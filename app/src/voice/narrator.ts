/**
 * Reads a list of lines aloud, and always knows the word it is at. Pages only show what it says.
 *
 * It asks a voice for the next lines ahead, and puts the pieces of sound in a row as they arrive. When that
 * voice doesn't answer, another reads on from the same word, and the iPhone's own is always the last.
 */

import { partOf, speechOf, type Line } from '@/domain/text';

import { lockScreen } from './lock-screen';
import { hushPhone, sayOnPhone } from './phone';
import { player } from './player';
import { recorded } from './recorded';
import { CantSay, nobody, type VoiceSource } from './source';
import { betweenTimes, gapFor, noPractice, Take, type Practice } from './take';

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
  /** When it stops by itself, or null. */
  sleep: Sleep | null;
  /** The paragraph that is said by itself, with the line in it and the word. */
  sample: string | null;
  sampleLine: number;
  sampleWord: number;
  /** That line was said, and the quiet after it goes on. */
  isSampleQuiet: boolean;
};
/** At a time, in milliseconds, or at the end of the section or page. A sentence is always said to its end. */
/** `minutes` is how long it was set for, which its key shows. */
export type Sleep = { until: number; minutes?: number } | 'part';
/** The voice that was picked first, and then those that step in for it. Behind them all is the iPhone's own. */
type Voice = { source: VoiceSource; voice: string };
export type Choice = {
  voices: Voice[];
  phoneVoice: string | null;
  /** Says the French lines. Without it the iPhone's own French voice does. */
  french?: Voice | null;
};

/** See `previewFrom`. */
type LineAt = (at: number) => Line | null | undefined;
export type Command = 'play' | 'pause' | 'forward' | 'back';
/** Keeps what is said by itself on the lock screen, where its keys work too. */
export type HandsFree = {
  title: string;
  /** Seconds until a line starts, and all there are. */
  times: (line: number) => { done: number; all: number };
  onCommand: (command: Command) => void;
};
type PreviewOptions = { speed?: number; handsFree?: HandsFree };

export const speeds = [0.75, 1, 1.25, 1.5, 1.75, 2] as const;
export const skipLengths = [5, 10, 15, 30] as const;
/** A skip of this many seconds or more lands at the start of a sentence. A short one is for hearing a word again. */
const longSkip = 10;
/** After a longer break than this it starts the sentence again, because nobody remembers half of one. */
const longBreak = 3 * 60_000;
/** Lines that are asked for before they are needed. */
const ahead = 3;
/** Lines that stay, for a jump back. About 5 MB. */
const behind = 12;
const looks = 40;
/** How often the phone's voice looks for a line that isn't there yet. */
const lookAgain = 250;
/** The iPhone's voice says nothing when it can't start, so after this many milliseconds it counts as gone. The
 * first time after the phone started can take a while. */
const longestQuiet = 25_000;
/** A downloaded voice or the PC gets this many seconds to give the next piece, and then another reads on. One that
 * was silent before gets less. It is counted while the app runs, so a phone that slept changes nothing. */
const longestWait = 30;
const shortWait = 6;
/** While another voice reads, the one that was picked is asked again after this many milliseconds, and then less
 * and less often. */
const firstRetry = 20_000;
const longestRetry = 600_000;
/** A letter lasts about this long, until enough was heard to know it better. */
const usualLetter = 1 / 15;

export class Narrator {
  private lines: Line[] = [];
  /** How many letters come before each line, and all of them at the end. */
  private letters: number[] = [0];
  /** More lines are on their way, such as the next pages, so the last one isn't the end. */
  private isMore = false;
  /** The phone's voice said the last line there is, and waits for more. */
  private isAtEnd = false;
  private pausedAt = 0;
  private skipLength: number = skipLengths[0];
  /** What was made so far, to know how fast this voice talks. */
  private heard = { letters: 0, seconds: 0 };
  private title = '';
  private choice: Choice = { voices: [], phoneVoice: null };
  /** Which of them is talking. It goes up when one doesn't answer. */
  private level = 0;
  /** The voice that was picked goes on after this line, because it only can't say this one. */
  private isOneLine = false;
  /** The voice that goes on after that line. */
  private levelAfter = 0;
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
    sleep: null,
    sample: null,
    sampleLine: 0,
    sampleWord: 0,
    isSampleQuiet: false,
  };
  /** What is said by itself, line by line. */
  private samples = new Map<number, Take>();
  /** What the lock screen belongs to while something by itself goes on there, also while that is paused. */
  private handsFree: HandsFree | null = null;
  private listeners = new Set<() => void>();
  private timer: ReturnType<typeof setInterval> | null = null;
  /** Goes up with each start and stop, so a late answer of an old one doesn't count. */
  private run = 0;
  private phoneSpoke = false;
  /** Seconds since a piece came, while nothing is heard. */
  private waited = 0;
  private silent = new Set<VoiceSource>();
  /** A line that the voice that was picked is asked to say while another one stands in. Once it did, it goes on
   * from that line. */
  private trial: { line: number; take: Take } | null = null;
  private retry = { at: 0, wait: firstRetry };
  /** For the French lines. */
  private practice = noPractice;
  /** How often the iPhone's voice said this line already, and when it began. */
  private round = { said: 0, began: 0 };
  /** Asked when everything was read. The lock screen stays while something else starts. */
  onEnd: (() => Promise<boolean> | null) | null = null;
  private quietTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    player.onMoved(() => this.look());
    player.onLost(() => {
      if (this.state.status === 'playing' && !this.isOnPhone) this.playFrom(this.state.line, this.state.word);
      else if (this.state.sample !== null) this.handsFree?.onCommand('play');
    });
    lockScreen?.addListener('onCommand', ({ command }) => {
      if (this.handsFree) {
        const isOn = this.state.sample !== null;
        return this.handsFree.onCommand(command === 'toggle' ? (isOn ? 'pause' : 'play') : command);
      }
      if (command === 'forward') this.skip(this.skipLength);
      else if (command === 'back') this.skip(-this.skipLength);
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
  /** A recording needs no voice, so it also plays where there is only the iPhone's. */
  private get isOnPhone() {
    const isRecorded = !!this.lines[this.state.line]?.heard && !this.isOneLine;
    return !this.choice.voices[this.level] && !isRecorded;
  }

  /** Opens something else to read. It is quiet until `play`. */
  open(lines: Line[], title: string, line = 0, word = 0) {
    this.quiet();
    this.letGo();
    this.dropTakes();
    this.setLines(lines);
    this.isMore = false;
    this.title = title;
    this.pausedAt = 0;
    this.set({ status: 'idle', line: Math.min(line, Math.max(0, lines.length - 1)), word, isWaiting: false });
    this.warm();
  }

  private setLines(lines: Line[]) {
    let sum = 0;
    this.letters = [0, ...lines.map(({ text }) => (sum += text.length))];
    this.lines = lines;
  }

  /**
   * More to read, such as the next section or page. What is being said goes on. The last line can have become
   * longer, when its sentence goes on overleaf, and then what was made of it is too short.
   */
  extend(lines: Line[], isMore = false) {
    const old = this.lines;
    const changed = old.findIndex((line, at) => line !== lines[at] && line.text !== lines[at]?.text);
    const wasOut = this.isOut();
    this.setLines(lines);
    this.isMore = isMore;
    if (changed >= 0) this.dropTakes((line) => line < changed);
    if (this.state.status !== 'playing') return this.warm();

    const { line, word } = this.state;
    if (wasOut) {
      // Everything was heard. It goes on in the middle of the line that grew, or with the next.
      if (changed === line) return this.goOnAt(line, Math.max(1, old[line].words.length));
      if (lines.length > old.length) return this.goOnAt(old.length, 0);
      if (!isMore) this.finish();
      return;
    }
    if (changed < 0) return this.pump();
    if (this.isOnPhone) return changed === line ? this.goOnAt(line, word) : undefined;
    const { next } = this;
    const isGiven = next.line > changed || (next.line === changed && (next.piece > 0 || next.skip > 0));
    if (isGiven) this.goOnAt(line, word);
    else this.pump();
  }

  /** For the lock screen. It shows from the next line on. */
  rename(title: string) {
    this.title = title;
  }

  /** True when all lines there are were said, and more are on their way. */
  private isOut() {
    if (this.state.status !== 'playing') return false;
    if (this.isOnPhone) return this.isAtEnd;
    const place = player.place();
    const last = this.lines.length - 1;
    return !!place?.isDry && place.line === last && this.next.line > last;
  }

  /** Starts again at a word, without giving a voice that is gone another try. */
  private goOnAt(line: number, word: number) {
    this.quiet();
    this.set({ line, word: Math.min(word, Math.max(0, this.lines[line].words.length - 1)), isWaiting: true });
    this.begin();
  }

  /** Another order of what is read. It goes on from the same line, if that is still there. */
  replace(lines: Line[]) {
    const was = this.lines[this.state.line]?.id;
    const line = lines.findIndex(({ id }) => id === was);
    const wasPlaying = this.state.status === 'playing';
    this.open(lines, this.title, Math.max(0, line), line < 0 ? 0 : this.state.word);
    if (wasPlaying) this.play();
  }

  /**
   * `isGentle` is for a voice that is back, such as the PC's. What is read isn't cut off for it: it goes on from
   * one of the next lines, once it has shown that it can.
   */
  choose(choice: Choice, isGentle = false) {
    const nameOf = ({ voices, phoneVoice, french }: Choice) =>
      [...voices.map(({ voice }) => voice), phoneVoice, french?.voice].join();
    const isSame =
      choice.voices.length === this.choice.voices.length &&
      nameOf(choice) === nameOf(this.choice) &&
      choice.voices.every(({ source }, at) => source === this.choice.voices[at].source);
    const isStill = this.state.status === 'playing' && isGentle;
    if (isSame) {
      if (isStill) this.retry.at = 0;
      return;
    }
    const [first, second] = [choice.voices[1], this.choice.voices[this.level]];
    if (
      isStill &&
      choice.voices.length > 0 &&
      first?.source === second?.source &&
      first?.voice === second?.voice
    ) {
      this.choice = choice;
      this.level = 1;
      this.isOneLine = false;
      this.retry = { at: 0, wait: firstRetry };
      return this.set({ isStandIn: true });
    }
    this.choice = choice;
    this.level = 0;
    this.dropTakes();
    this.heard = { letters: 0, seconds: 0 };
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
    const isLong = Date.now() - this.pausedAt > longBreak;
    this.playFrom(this.state.line, isLong ? 0 : this.state.word);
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
    this.dropTakes((one) => {
      const take = this.takes.get(one)!;
      // One that was made to be said twice may no longer be wanted that way.
      return !take.problem && take.practiced === this.practiceOf(one);
    });
    const { sleep } = this.state;
    const isOver = sleep !== null && sleep !== 'part' && sleep.until <= Date.now();
    this.set({
      status: 'playing',
      line,
      word,
      isWaiting: true,
      isStandIn: false,
      isSilent: false,
      sleep: isOver ? null : sleep,
    });
    this.handsFree = null;
    const { done, all } = this.times();
    void lockScreen?.playing(this.title, done, all, this.state.speed).catch(() => undefined);
    this.begin();
  }

  /** Says each French line more than once, or leaves time to say it. What was made without that is made again. */
  setPractice(practice: Practice) {
    if (practice.times === this.practice.times && practice.hasGap === this.practice.hasGap) return;
    this.practice = practice;
    const isFrench = (line: number) => this.lines[line]?.language === 'fr';
    if (this.state.status === 'playing' && isFrench(this.state.line)) {
      this.dropTakes((line) => !isFrench(line));
      return this.playFrom(this.state.line, this.state.word);
    }
    const { line: heard } = this.state;
    this.dropTakes((line) => !isFrench(line) || line === heard || line < this.next.line);
  }

  /** Starts at the line and word it is at, with the voice whose turn it is. */
  private begin() {
    this.round = { said: 0, began: 0 };
    if (this.isOnPhone) return this.sayLine();
    // A slower example may have been heard.
    player.setSpeed(this.state.speed);
    this.next = { line: this.state.line, piece: 0, skip: this.state.word };
    this.waited = 0;
    this.timer = setInterval(() => {
      this.look();
      this.minds();
      this.tryAgain();
    }, looks);
    this.pump();
  }

  /**
   * The app is in front again. Should the voice have stopped while the phone was locked, it goes on from the
   * same word.
   */
  wake() {
    if (this.state.status !== 'playing' || this.isOnPhone) return;
    const place = player.place();
    if (!place?.isDry || this.isOut()) return;
    this.dropTakes((line) => this.takes.get(line)!.isDone);
    this.playFrom(this.state.line, this.state.word);
  }

  pause() {
    if (this.state.status !== 'playing') return;
    this.look();
    // The sleep timer or the end can have come at this very moment.
    if (this.now.status === 'playing') this.rest({});
  }

  private rest(change: Partial<Narration>) {
    this.quiet();
    this.pausedAt = Date.now();
    this.set({ ...change, status: 'paused', isWaiting: false });
    const { done, all } = this.times();
    void lockScreen?.paused(this.title, done, all).catch(() => undefined);
  }

  /** Goes to a line without a sound. */
  seek(line: number) {
    this.pause();
    if (this.lines[line]) this.set({ line, word: 0 });
  }

  setSleep(sleep: Sleep | null) {
    this.set({ sleep });
  }

  /** Stops before this line when the sleep timer says so. */
  private sleepsBefore(line: number): boolean {
    const { sleep, line: last } = this.state;
    if (!sleep) return false;
    const isDue =
      sleep === 'part' ? partOf(this.lines[line]) !== partOf(this.lines[last]) : sleep.until <= Date.now();
    if (isDue) this.rest({ line, word: 0, sleep: null });
    return isDue;
  }

  /** Seconds that were heard and all there are, at the usual speed. A good guess, because most isn't made yet. */
  times(): { done: number; all: number } {
    const letter = this.letterSeconds;
    const { line, word } = this.state;
    const into = this.lines[line]?.words[word]?.from ?? 0;
    return { done: ((this.letters[line] ?? 0) + into) * letter, all: this.letters.at(-1)! * letter };
  }
  private get letterSeconds() {
    // Counts as if a while was heard already, so the first short lines don't throw it off.
    const { letters, seconds } = this.heard;
    return (seconds + 400 * usualLetter) / (letters + 400);
  }

  /** Leaves. The place stays, for the next time. */
  close() {
    this.quiet();
    this.handsFree = null;
    this.dropTakes();
    this.setLines([]);
    this.isMore = false;
    this.set({ status: 'idle', isWaiting: false, sleep: null });
    void lockScreen?.stopped().catch(() => undefined);
  }

  /**
   * Says something by itself, to show how a voice sounds or to hear it again. The place in what is read stays.
   * `sample` and its word say where it is.
   */
  preview(said: Line | Line[], speed?: number) {
    const lines = [said].flat();
    if (lines[0]) return this.previewFrom(lines[0].para, 0, (at) => lines[at] ?? null, { speed });
    this.pause();
    this.quiet();
    this.dropTakes();
  }
  /**
   * The same for lines that are made while it talks, such as a translation. `lineAt` gives nothing for one that
   * isn't there yet, and null after the last.
   */
  previewFrom(name: string, first: number, lineAt: LineAt, options: PreviewOptions = {}) {
    const { speed, handsFree } = options;
    this.pause();
    this.quiet();
    this.dropTakes();
    if (handsFree) this.holdLock(handsFree, first);
    else this.letGo();
    this.set({ sample: name, sampleLine: first, sampleWord: 0, isSampleQuiet: false });
    player.setSpeed(speed ?? this.state.speed);
    const mine = this.run;
    /** The line that no voice but the phone's can say. It waits for the ones before it. */
    let left = -1;
    let asked = first - 1;
    /** The last line with a sound, and the last one that is behind us. */
    let loud = first - 1;
    let past = first;
    let isAll = false;
    const say = (at: number, line: Line) => {
      const using = this.voiceFor(line, this.choice.voices[0]);
      if (!using) return void (left = at);
      let given = 0;
      const take: Take = new Take(using.source, using.voice, line, () => {
        this.waited = 0;
        if (mine !== this.run || left >= 0) return take.drop();
        for (; given < take.pieces.length; given++) {
          player.add(at, take.pieces[given].sound, take.pieces[given].from);
          loud = at;
        }
        if (take.problem) left = at;
        else if (take.isDone && given === 0) past = Math.max(past, at);
        look();
      });
      this.samples.set(at, take);
      // It gets its own time to answer, however long the lines before it took.
      this.waited = 0;
    };
    const askMore = () => {
      const isReady = () => asked < first || !!this.samples.get(asked)?.isDone;
      while (!isAll && left < 0 && asked < past + ahead && isReady()) {
        const line = lineAt(asked + 1);
        if (line === undefined) return;
        if (line === null) isAll = true;
        else say(++asked, line);
      }
    };
    const look = () => {
      const place = player.place();
      const take = place && this.samples.get(place.line);
      if (take) {
        past = Math.max(past, place.line);
        if (place.line !== this.state.sampleLine) this.tellWhere(place.line);
        this.set({
          sampleLine: place.line,
          sampleWord: take.wordAt(place.seconds),
          isSampleQuiet: take.isDone && place.seconds >= take.spoken,
        });
      }
      for (const [at, old] of this.samples) {
        if (at >= past - 1) break;
        old.drop();
        this.samples.delete(at);
      }
      askMore();
      if (place && !place.isDry) return;
      const making = this.samples.get(asked);
      if (left < 0 && making && !making.isDone && this.waited > longestWait) left = asked;
      if (left >= 0) this.previewOnPhone(name, left, lineAt, options);
      else if (
        isAll &&
        (place?.line ?? first - 1) === loud &&
        (asked < first || this.samples.get(asked)?.isDone)
      )
        this.hush();
    };
    look();
    if (mine !== this.run) return;
    this.waited = 0;
    this.timer = setInterval(() => {
      this.waited += looks / 1000;
      look();
    }, looks);
  }
  private previewOnPhone(name: string, at: number, lineAt: LineAt, options: PreviewOptions) {
    const line = lineAt(at);
    this.quiet();
    if (line === null) return this.tellLockPaused();
    this.set({ sample: name, sampleLine: at, sampleWord: 0, isSampleQuiet: false });
    this.tellWhere(at);
    const mine = this.run;
    const go = (to: number) => mine === this.run && this.previewOnPhone(name, to, lineAt, options);
    if (!line) return void setTimeout(() => go(at), lookAgain);
    const { text, wordAt } = speechOf(line.words, 0);
    if (!text) return void setTimeout(() => go(at + 1), 0);
    this.phoneSpoke = true;
    sayOnPhone(
      text,
      this.choice.phoneVoice,
      options.speed ?? this.state.speed,
      {
        onStart: () => undefined,
        onWord: (place) => mine === this.run && this.set({ sampleWord: wordAt(place) }),
        onDone: () => {
          if (mine !== this.run) return;
          if (line.rest > 0) this.set({ isSampleQuiet: true });
          setTimeout(() => go(at + 1), line.rest * 1000);
        },
        onError: () => mine === this.run && this.hush(),
      },
      line.language,
    );
  }
  /** Ends what is said by itself. */
  hush() {
    if (this.state.sample === null) return;
    this.quiet();
    this.tellLockPaused();
  }

  private holdLock(handsFree: HandsFree, line: number) {
    this.handsFree = handsFree;
    const { done, all } = handsFree.times(line);
    void lockScreen?.playing(handsFree.title, done, all, this.state.speed).catch(() => undefined);
  }
  private tellWhere(line: number) {
    if (!this.handsFree) return;
    const { done, all } = this.handsFree.times(line);
    void lockScreen?.moved(done, all, this.state.speed).catch(() => undefined);
  }
  private tellLockPaused() {
    if (!this.handsFree) return;
    const { done, all } = this.handsFree.times(this.state.sampleLine);
    void lockScreen?.paused(this.handsFree.title, done, all).catch(() => undefined);
  }
  /** Gives the lock screen back, when the page with what is said by itself goes away. */
  letGo() {
    if (!this.handsFree) return;
    this.hush();
    this.handsFree = null;
    void lockScreen?.stopped().catch(() => undefined);
  }

  /** For the lock screen and for headphones too. */
  setSkip(seconds: number) {
    this.skipLength = seconds;
    void lockScreen?.setSkip(seconds).catch(() => undefined);
  }

  setSpeed(speed: number) {
    this.set({ speed });
    this.tellLockScreen();
    const isLive = player.setSpeed(speed);
    if (this.state.status === 'playing' && (this.isOnPhone || !isLive))
      this.playFrom(this.state.line, this.state.word);
  }

  /** The clock on the lock screen runs by itself. With each line it is put right. */
  private tellLockScreen() {
    if (this.state.status !== 'playing') return;
    const { done, all } = this.times();
    void lockScreen?.moved(done, all, this.state.speed).catch(() => undefined);
  }

  /** By this many seconds. Paused, it moves and stays paused. */
  skip(seconds: number) {
    if (this.lines.length === 0) return;
    this.look();
    let { line } = this.state;
    let at = this.startOf(line, this.state.word) + seconds;
    while (at < 0 && line > 0) at += this.lengthOf(--line);
    while (line < this.lines.length - 1 && at >= this.lengthOf(line)) at -= this.lengthOf(line++);
    let word = this.wordAt(line, Math.max(0, at));
    if (Math.abs(seconds) >= longSkip) {
      const { line: was, word: from } = this.state;
      const last = this.lines.length - 1;
      if (seconds > 0 && line === was && line < last) line += 1;
      // At the start already, so it is the sentence before that is wanted.
      if (seconds < 0 && line === was && from <= 1 && line > 0) line -= 1;
      if (seconds < 0 || line !== was) word = 0;
    }
    this.pausedAt = Date.now();
    if (this.state.status === 'playing') this.playFrom(line, word);
    else this.set({ status: this.state.status === 'finished' ? 'paused' : this.state.status, line, word });
  }

  // How long things are: from the sound where it is made, and a guess for the rest.
  private lengthOf(line: number) {
    const take = this.takes.get(line);
    return take?.isDone
      ? Math.max(0.1, take.seconds)
      : Math.max(1, this.lines[line].text.length) * this.letterSeconds;
  }
  private startOf(line: number, word: number) {
    const take = this.takes.get(line);
    const made = take?.isDone ? take.startOf(word) : null;
    return made ?? (this.lines[line].words[word]?.from ?? 0) * this.letterSeconds;
  }
  private wordAt(line: number, seconds: number) {
    const take = this.takes.get(line);
    if (take?.isDone) return take.wordAt(seconds);
    const { words } = this.lines[line];
    const letter = this.letterSeconds;
    return Math.max(
      0,
      words.findLastIndex(({ from }) => from * letter <= seconds),
    );
  }

  private quiet() {
    this.run += 1;
    this.isAtEnd = false;
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    if (this.quietTimer) clearTimeout(this.quietTimer);
    this.quietTimer = null;
    this.dropTrial();
    player.clear();
    if (this.phoneSpoke) void hushPhone();
    this.phoneSpoke = false;
    this.samples.forEach((take) => take.drop());
    this.samples.clear();
    this.set({ sample: null });
  }

  private dropTakes(keep: (line: number) => boolean = () => false) {
    for (const [line, take] of this.takes) {
      if (keep(line)) continue;
      take.drop();
      this.takes.delete(line);
    }
  }

  /** The voice for the language of a line, or the recording of it. */
  private voiceFor({ language, heard }: Line, usual?: Voice): Voice | undefined {
    if (heard) return { source: recorded, voice: '' };
    if (language !== 'fr') return usual;
    return this.choice.french ?? (usual && { source: nobody, voice: '' });
  }

  private take(line: number): Take | null {
    if (!this.lines[line] || this.isOnPhone) return null;
    // Beside a recording, a line that isn't in it waits for the iPhone's voice.
    const usual = this.choice.voices[this.level] ?? { source: nobody, voice: '' };
    const using = this.voiceFor(this.lines[line], usual)!;
    const old = this.takes.get(line);
    if (old) return old;
    const { length } = this.lines[line].text;
    const tell = () => {
      this.waited = 0;
      if (take.pieces.length > 0) this.silent.delete(using.source);
      if (take.isDone) this.learn(length, take.spoken);
      if (this.takes.get(line) === take && this.state.status === 'playing' && !this.isOnPhone) this.pump();
    };
    const practice = this.practiceOf(line);
    const take: Take = new Take(using.source, using.voice, this.lines[line], tell, practice);
    this.takes.set(line, take);
    return take;
  }

  private practiceOf(line: number): Practice {
    return this.lines[line]?.language === 'fr' ? this.practice : noPractice;
  }

  /** Learns how fast this voice talks. What was long ago counts less. */
  private learn(letters: number, seconds: number) {
    const { heard } = this;
    const old = heard.letters > 4000 ? 0.5 : 1;
    this.heard = { letters: heard.letters * old + letters, seconds: heard.seconds * old + seconds };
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
      if (this.next.piece === 0 && this.next.skip === 0) this.comeBack(line);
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

  /** Gives up on a voice that says neither a word nor that something is wrong. */
  private minds() {
    const take = this.takes.get(this.next.line);
    if (!this.state.isWaiting || this.state.status !== 'playing' || this.isOnPhone || !take) return;
    this.waited += looks / 1000;
    const voice = this.voiceFor(this.lines[this.next.line], this.choice.voices[this.level]);
    if (take.isDone || take.problem || !voice) return;
    if (this.waited < (this.silent.has(voice.source) ? shortWait : longestWait)) return;
    this.silent.add(voice.source);
    take.problem = new Error('That voice gave no answer.');
    this.standIn(this.next.line);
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
    // When the French voice fails, the other one is still there for the next line in its own language.
    this.isOneLine =
      take?.problem instanceof CantSay || this.lines[broken].language === 'fr' || !!this.lines[broken].heard;
    if (this.isOneLine) this.levelAfter = this.level;
    this.level = this.isOneLine ? this.choice.voices.length : this.level + 1;
    this.retry = { at: Date.now() + firstRetry, wait: firstRetry };
    this.set({ line: broken, word, isStandIn: !this.isOneLine, isWaiting: true });
    this.begin();
  }

  private dropTrial() {
    this.trial?.take.drop();
    this.trial = null;
  }
  /** Asks the voice that was picked for a line further on, while another one stands in. */
  private tryAgain() {
    if (!this.state.isStandIn || this.isOneLine || this.level === 0) return this.dropTrial();
    if (this.trial?.take.problem) this.dropTrial();
    if (this.trial || Date.now() < this.retry.at) return;
    const line = Math.max(this.state.line, this.isOnPhone ? 0 : this.next.line) + 2;
    const voice = this.choice.voices[0];
    if (!this.lines[line] || this.lines[line].language === 'fr') return;
    const { wait } = this.retry;
    this.retry = { at: Date.now() + wait, wait: Math.min(longestRetry, wait * 2) };
    this.trial = {
      line,
      take: new Take(voice.source, voice.voice, this.lines[line], () => undefined, this.practiceOf(line)),
    };
  }
  /** From this line on, when it has said it. True then. */
  private comeBack(line: number): boolean {
    const { trial } = this;
    if (!trial || trial.line > line) return false;
    if (trial.line < line || !trial.take.isDone || trial.take.pieces.length === 0) {
      this.dropTrial();
      return false;
    }
    this.trial = null;
    this.dropTakes((one) => one < line);
    this.takes.set(line, trial.take);
    this.level = 0;
    this.silent.delete(this.choice.voices[0].source);
    this.heard = { letters: 0, seconds: 0 };
    this.set({ isStandIn: false });
    for (let next = line + 1; next <= Math.min(this.state.line + ahead, this.lines.length - 1); next++)
      this.take(next);
    return true;
  }

  /** Looks where the sound is, and lights that word. */
  private look() {
    if (this.state.status !== 'playing' || this.isOnPhone) return;
    const place = player.place();
    if (place) {
      const take = this.takes.get(place.line);
      if (take) {
        if (this.isOut() && !this.isMore) return this.finish();
        const isNewLine = place.line !== this.state.line;
        if (isNewLine && this.sleepsBefore(place.line)) return;
        this.set({ line: place.line, word: take.wordAt(place.seconds), isWaiting: place.isDry });
        if (isNewLine) this.tellLockScreen();
        if (!isNewLine && !place.isDry) return;
      }
    }
    this.pump();
  }

  private finish() {
    const { sleep } = this.state;
    this.quiet();
    this.set({ status: 'finished', line: 0, word: 0, isWaiting: false, sleep: null });
    const stop = () => void lockScreen?.stopped().catch(() => undefined);
    // "To the end of this part" means that nothing comes after it. A time to sleep goes on counting.
    const next = sleep === 'part' ? null : this.onEnd?.();
    if (!next) return stop();
    void next.then((isOn) => (isOn ? this.setSleep(sleep) : stop()), stop);
  }

  /** One line with the iPhone's voice, and then the next. */
  private sayLine() {
    const mine = this.run;
    const { line, word, speed } = this.state;
    const { text, wordAt } = speechOf(this.lines[line].words, word);
    const { times, hasGap } = this.lines[line].language === 'fr' ? this.practice : noPractice;
    this.round.began = Date.now();
    const later = (seconds: number, what: () => void) =>
      void setTimeout(() => mine === this.run && what(), seconds * 1000);
    const onDone = () => {
      if (mine !== this.run) return;
      const took = (Date.now() - this.round.began) / 1000;
      if (++this.round.said < times) {
        return later(betweenTimes, () => {
          this.set({ word: 0 });
          this.sayLine();
        });
      }
      this.round.said = 0;
      if (hasGap) later(gapFor(took), goOn);
      else goOn();
    };
    const goOn = () => {
      if (mine !== this.run) return;
      if (line >= this.lines.length - 1) {
        if (!this.isMore) return this.finish();
        this.isAtEnd = true;
        return this.set({ isWaiting: true });
      }
      if (this.sleepsBefore(line + 1)) return;
      this.set({ line: line + 1, word: 0 });
      this.tellLockScreen();
      setTimeout(() => {
        if (mine !== this.run) return;
        this.tryAgain();
        if (this.comeBack(line + 1)) return this.begin();
        if (!this.isOneLine) return this.isOnPhone ? this.sayLine() : this.begin();
        this.isOneLine = false;
        this.level = this.levelAfter;
        this.set({ isWaiting: true });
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
    sayOnPhone(
      text,
      this.choice.phoneVoice,
      speed,
      {
        onStart: () => mine === this.run && this.set({ isWaiting: false }),
        onWord: (place) => {
          if (mine === this.run) this.set({ word: wordAt(place), isWaiting: false });
        },
        onDone,
        onError,
      },
      this.lines[line].language,
    );
  }
}
