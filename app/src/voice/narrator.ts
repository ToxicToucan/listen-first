/**
 * Reads a list of lines aloud, and always knows the word it is at. Pages only show what it says.
 *
 * It asks a voice for the next lines ahead, and puts the pieces of sound in a row as they arrive. When that
 * voice doesn't answer, another reads on from the same word, and the iPhone's own is always the last.
 */

import { speechOf, type Line } from '@/domain/text';

import { lockScreen } from './lock-screen';
import { hushPhone, sayOnPhone } from './phone';
import { player } from './player';
import { CantSay, type VoiceSource } from './source';
import { Take } from './take';

export type Status = 'idle' | 'playing' | 'paused' | 'finished';
export type Narration = {
  status: Status;
  line: number;
  word: number;
  /** Asked for, and not heard yet. */
  isWaiting: boolean;
  /** Another voice reads, because the one that was picked doesn't answer. */
  isStandIn: boolean;
  /** Nothing can read aloud. */
  isSilent: boolean;
  speed: number;
};
/** The voice that was picked first, and then those that step in for it. Behind them all is the iPhone's own. */
export type Choice = { voices: { source: VoiceSource; voice: string }[]; phoneVoice: string | null };

export const speeds = [0.75, 1, 1.25, 1.5, 1.75, 2] as const;
export const skipSeconds = 5;
/** Lines that are asked for before they are needed. */
const ahead = 3;
/** Lines that stay, for a jump back. About 5 MB. */
const behind = 12;
const looks = 40;
/** The iPhone's voice says nothing when it can't start, so after this many milliseconds it counts as gone. The
 * first time after the phone started can take a while. */
const longestQuiet = 25_000;
/** A letter lasts about this long, for what isn't made yet. */
const letterSeconds = 1 / 15;

export class Narrator {
  private lines: Line[] = [];
  private title = '';
  private choice: Choice = { voices: [], phoneVoice: null };
  /** Which of them is talking. It goes up when one doesn't answer. */
  private level = 0;
  /** The voice that was picked goes on after this line, because it only can't say this one. */
  private isOneLine = false;
  private takes = new Map<number, Take>();
  /** The next piece for the player: its line and its number there. */
  private next = { line: 0, piece: 0, skip: 0 };
  private state: Narration = {
    status: 'idle',
    line: 0,
    word: 0,
    isWaiting: false,
    isStandIn: false,
    isSilent: false,
    speed: 1,
  };
  private listeners = new Set<() => void>();
  private timer: ReturnType<typeof setInterval> | null = null;
  /** Goes up with each start and stop, so a late answer of an old one doesn't count. */
  private run = 0;
  private phoneSpoke = false;
  private quietTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    player.onMoved(() => this.look());
    player.onLost(() => {
      if (this.state.status === 'playing' && !this.isOnPhone) this.playFrom(this.state.line, this.state.word);
    });
    lockScreen?.addListener('onCommand', ({ command }) => {
      if (command === 'forward') this.skip(skipSeconds);
      else if (command === 'back') this.skip(-skipSeconds);
      else if (command === 'pause' || (command === 'toggle' && this.state.status === 'playing')) this.pause();
      else if (this.state.status !== 'playing') this.play();
    });
  }

  get now(): Narration {
    return this.state;
  }
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => void this.listeners.delete(listener);
  };
  private set(change: Partial<Narration>) {
    const isNew = (Object.keys(change) as (keyof Narration)[]).some((key) => change[key] !== this.state[key]);
    if (!isNew) return;
    this.state = { ...this.state, ...change };
    this.listeners.forEach((tell) => tell());
  }
  private get isOnPhone() {
    return !this.choice.voices[this.level];
  }

  /** Opens something else to read. It is quiet until `play`. */
  open(lines: Line[], title: string, line = 0, word = 0) {
    this.quiet();
    this.dropTakes();
    this.lines = lines;
    this.title = title;
    this.set({ status: 'idle', line: Math.min(line, Math.max(0, lines.length - 1)), word, isWaiting: false });
    this.warm();
  }

  /** More to read, such as the next section or page. What is being said goes on. */
  extend(lines: Line[]) {
    this.lines = lines;
    if (this.state.status === 'playing') this.pump();
  }

  /** Another order of what is read. It goes on from the same line, if that is still there. */
  replace(lines: Line[]) {
    const was = this.lines[this.state.line]?.id;
    const line = lines.findIndex(({ id }) => id === was);
    const wasPlaying = this.state.status === 'playing';
    this.open(lines, this.title, Math.max(0, line), line < 0 ? 0 : this.state.word);
    if (wasPlaying) this.play();
  }

  choose(choice: Choice) {
    const nameOf = ({ voices, phoneVoice }: Choice) =>
      [...voices.map(({ voice }) => voice), phoneVoice].join();
    const isSame =
      nameOf(choice) === nameOf(this.choice) &&
      choice.voices.every(({ source }, at) => source === this.choice.voices[at].source);
    if (isSame) return;
    this.choice = choice;
    this.level = 0;
    this.dropTakes();
    this.set({ isStandIn: false });
    if (this.state.status === 'playing') this.playFrom(this.state.line, this.state.word);
    else this.warm();
  }

  /** Has the first line made before anyone taps Play. */
  private warm() {
    if (!this.isOnPhone && this.lines.length > 0) this.take(this.state.line);
  }

  play() {
    if (this.state.status === 'finished') return this.playFrom(0, 0);
    this.playFrom(this.state.line, this.state.word);
  }

  playFrom(line: number, word = 0) {
    if (line < 0 || line >= this.lines.length) return;
    this.quiet();
    // The voice that was picked gets another chance with every tap. When it is still gone, the wait is short.
    if (this.level > 0) {
      this.level = 0;
      this.isOneLine = false;
      this.dropTakes();
    }
    this.dropTakes((one) => !this.takes.get(one)!.problem);
    this.set({ status: 'playing', line, word, isWaiting: true, isStandIn: false, isSilent: false });
    void lockScreen?.playing(this.title).catch(() => undefined);
    this.begin();
  }

  /** Starts at the line and word it is at, with the voice whose turn it is. */
  private begin() {
    if (this.isOnPhone) return this.sayLine();
    this.next = { line: this.state.line, piece: 0, skip: this.state.word };
    this.timer = setInterval(() => this.look(), looks);
    this.pump();
  }

  pause() {
    if (this.state.status !== 'playing') return;
    this.look();
    this.quiet();
    this.set({ status: 'paused', isWaiting: false });
    void lockScreen?.paused(this.title).catch(() => undefined);
  }

  /** Leaves. The place stays, for the next time. */
  close() {
    this.quiet();
    this.dropTakes();
    this.lines = [];
    this.set({ status: 'idle', isWaiting: false });
    void lockScreen?.stopped().catch(() => undefined);
  }

  /** Says one line to show how a voice sounds. Nothing else moves. */
  preview(line: Line) {
    this.pause();
    this.quiet();
    this.dropTakes();
    const mine = this.run;
    const { voices, phoneVoice } = this.choice;
    const onPhone = () => {
      if (mine !== this.run) return;
      this.phoneSpoke = true;
      const nothing = () => undefined;
      sayOnPhone(line.text, phoneVoice, this.state.speed, {
        onStart: nothing,
        onWord: nothing,
        onDone: nothing,
        onError: nothing,
      });
    };
    const [first] = voices;
    if (!first) return onPhone();
    let given = 0;
    const take: Take = new Take(first.source, first.voice, line, () => {
      if (mine !== this.run) return take.drop();
      for (; given < take.pieces.length; given++)
        player.add(0, take.pieces[given].sound, take.pieces[given].from);
      if (take.problem) onPhone();
    });
  }

  setSpeed(speed: number) {
    this.set({ speed });
    const isLive = player.setSpeed(speed);
    if (this.state.status === 'playing' && (this.isOnPhone || !isLive))
      this.playFrom(this.state.line, this.state.word);
  }

  /** By this many seconds. Paused, it moves and stays paused. */
  skip(seconds: number) {
    if (this.lines.length === 0) return;
    this.look();
    let { line } = this.state;
    let at = this.startOf(line, this.state.word) + seconds;
    while (at < 0 && line > 0) at += this.lengthOf(--line);
    while (line < this.lines.length - 1 && at >= this.lengthOf(line)) at -= this.lengthOf(line++);
    const word = this.wordAt(line, Math.max(0, at));
    if (this.state.status === 'playing') this.playFrom(line, word);
    else this.set({ status: this.state.status === 'finished' ? 'paused' : this.state.status, line, word });
  }

  // How long things are: from the sound where it is made, and a guess for the rest.
  private lengthOf(line: number) {
    const take = this.takes.get(line);
    return take?.isDone
      ? Math.max(0.1, take.seconds)
      : Math.max(1, this.lines[line].text.length) * letterSeconds;
  }
  private startOf(line: number, word: number) {
    const take = this.takes.get(line);
    const made = take?.isDone ? take.startOf(word) : null;
    return made ?? (this.lines[line].words[word]?.from ?? 0) * letterSeconds;
  }
  private wordAt(line: number, seconds: number) {
    const take = this.takes.get(line);
    if (take?.isDone) return take.wordAt(seconds);
    const { words } = this.lines[line];
    return Math.max(
      0,
      words.findLastIndex(({ from }) => from * letterSeconds <= seconds),
    );
  }

  private quiet() {
    this.run += 1;
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    if (this.quietTimer) clearTimeout(this.quietTimer);
    this.quietTimer = null;
    player.clear();
    if (this.phoneSpoke) void hushPhone();
    this.phoneSpoke = false;
  }

  private dropTakes(keep: (line: number) => boolean = () => false) {
    for (const [line, take] of this.takes) {
      if (keep(line)) continue;
      take.drop();
      this.takes.delete(line);
    }
  }

  private take(line: number): Take | null {
    const using = this.choice.voices[this.level];
    if (!using || !this.lines[line]) return null;
    const old = this.takes.get(line);
    if (old) return old;
    const take = new Take(using.source, using.voice, this.lines[line], () => {
      if (this.takes.get(line) === take && this.state.status === 'playing' && !this.isOnPhone) this.pump();
    });
    this.takes.set(line, take);
    return take;
  }

  /** Gives the player what has arrived, and asks for what comes next. */
  private pump() {
    if (this.state.status !== 'playing' || this.isOnPhone) return;
    const { line: heard } = this.state;
    // The PC makes one line at a time, so after a jump it must not go on with the old ones.
    this.dropTakes(
      (line) =>
        line >= heard - behind && line <= heard + ahead && (line >= heard || this.takes.get(line)!.isDone),
    );
    for (let line = this.next.line; line <= Math.min(heard + ahead, this.lines.length - 1); line++)
      this.take(line);

    while (this.next.line <= heard + ahead) {
      const { line } = this.next;
      const take = this.takes.get(line);
      if (!take) return;
      if (this.next.skip > 0) {
        const start = take.startOf(this.next.skip);
        if (start === null && !take.problem) return;
        this.addFrom(take, line, start ?? 0);
        this.next = { line, piece: take.pieces.length, skip: 0 };
      }
      for (; this.next.piece < take.pieces.length; this.next.piece++) {
        const { sound, from } = take.pieces[this.next.piece];
        player.add(line, sound, from);
      }
      if (take.problem) return this.standIn(line);
      if (!take.isDone) return;
      this.next = { line: line + 1, piece: 0, skip: 0 };
    }
  }

  /** Adds a line from the middle on. */
  private addFrom(take: Take, line: number, start: number) {
    for (const { sound, from } of take.pieces) {
      // Two bytes make a sample, so the cut has to be at an even one.
      const cut = Math.max(0, Math.round((start - from) * 24_000)) * 2;
      if (cut < sound.length) player.add(line, sound.subarray(cut), from + cut / 48_000);
    }
  }

  /** A voice is gone, such as one on a PC that was turned off. What it made is still played, and then the next goes on. */
  private standIn(broken: number) {
    const place = player.place();
    if (place && !place.isDry && place.line < broken) return;
    const take = this.takes.get(broken);
    const word =
      place?.line === broken && take
        ? take.wordAt(place.seconds)
        : broken === this.state.line
          ? this.state.word
          : 0;
    this.quiet();
    this.dropTakes();
    this.isOneLine = take?.problem instanceof CantSay;
    this.level = this.isOneLine ? this.choice.voices.length : this.level + 1;
    this.set({ line: broken, word, isStandIn: !this.isOneLine, isWaiting: true });
    this.begin();
  }

  /** Looks where the sound is, and lights that word. */
  private look() {
    if (this.state.status !== 'playing' || this.isOnPhone) return;
    const place = player.place();
    if (place) {
      const take = this.takes.get(place.line);
      if (take) {
        const isEnd =
          place.isDry && place.line === this.lines.length - 1 && this.next.line >= this.lines.length;
        if (isEnd) return this.finish();
        const isNewLine = place.line !== this.state.line;
        this.set({ line: place.line, word: take.wordAt(place.seconds), isWaiting: place.isDry });
        if (!isNewLine && !place.isDry) return;
      }
    }
    this.pump();
  }

  private finish() {
    this.quiet();
    this.set({ status: 'finished', line: 0, word: 0, isWaiting: false });
    void lockScreen?.stopped().catch(() => undefined);
  }

  /** One line with the iPhone's voice, and then the next. */
  private sayLine() {
    const mine = this.run;
    const { line, word, speed } = this.state;
    const { text, wordAt } = speechOf(this.lines[line].words, word);
    const goOn = () => {
      if (mine !== this.run) return;
      if (line >= this.lines.length - 1) return this.finish();
      this.set({ line: line + 1, word: 0 });
      setTimeout(() => {
        if (mine !== this.run) return;
        if (!this.isOneLine) return this.sayLine();
        this.isOneLine = false;
        this.level = 0;
        this.begin();
      }, this.lines[line].rest * 1000);
    };
    if (!text) return goOn();
    this.phoneSpoke = true;
    const onError = () => {
      if (mine !== this.run) return;
      this.quiet();
      this.set({ status: 'paused', isWaiting: false, isSilent: true });
    };
    if (this.quietTimer) clearTimeout(this.quietTimer);
    this.quietTimer = setTimeout(() => this.state.isWaiting && onError(), longestQuiet);
    sayOnPhone(text, this.choice.phoneVoice, speed, {
      onStart: () => mine === this.run && this.set({ isWaiting: false }),
      onWord: (place) => {
        if (mine === this.run) this.set({ word: wordAt(place), isWaiting: false });
      },
      onDone: goOn,
      onError,
    });
  }
}
