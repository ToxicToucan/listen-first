/** One line as a voice said it: its sound and the time of each word. It fills up while it plays. */

import { speechOf, type Line } from '@/domain/text';

import { bytesPerSecond } from './player.types';
import type { VoiceSource } from './source';

/** The light goes on a little early. Seeing a word after hearing it feels late, and before it doesn't. */
const early = 0.04;

/** How a line is practiced: said this many times, and then quiet for as long as it takes to say it yourself. */
export type Practice = { times: number; hasGap: boolean };
export const noPractice: Practice = { times: 1, hasGap: false };
/** Seconds between two times. */
export const betweenTimes = 0.6;
/** Saying it yourself takes a little longer than the voice does. */
export const gapFor = (seconds: number) => seconds * 1.25 + 0.6;

export class Take {
  readonly pieces: { sound: Uint8Array; from: number }[] = [];
  seconds = 0;
  /** How long it takes to say it once. */
  spoken = 0;
  isDone = false;
  problem: unknown = null;
  /** When each word starts, in order. */
  private readonly times: { word: number; from: number }[] = [];
  private readonly over = new AbortController();

  constructor(
    source: VoiceSource,
    voice: string,
    line: Line,
    tell: () => void,
    readonly practiced = noPractice,
  ) {
    void this.fill(source, voice, line, tell, practiced);
  }

  private async fill(source: VoiceSource, voice: string, line: Line, tell: () => void, practice: Practice) {
    const { text, wordAt } = speechOf(line.words);
    try {
      if (text) {
        for await (const piece of source.say(text, voice, this.over.signal, line)) {
          if (this.over.signal.aborted) return;
          if ('words' in piece) {
            this.time(piece.words.map(([start, , from]) => ({ word: wordAt(start), from })));
          } else if ('starts' in piece) {
            this.time(piece.starts);
          } else {
            this.push(piece.sound);
            tell();
          }
        }
      }
      this.spoken = this.seconds;
      this.practice(practice);
      if (line.rest > 0) this.pause(line.rest);
      this.isDone = true;
    } catch (error) {
      this.problem = error;
    }
    if (!this.over.signal.aborted) tell();
  }

  /** A voice can guess at first and be exact a moment later, so a word that is known already moves. */
  private time(found: { word: number; from: number }[]) {
    found.forEach(({ word, from }, at) => {
      // Words like "$3.50" are said in several, and the first of them counts.
      if (found[at - 1]?.word === word) return;
      const known = this.times.find((one) => one.word === word);
      if (known) known.from = from;
      else this.times.push({ word, from });
    });
  }

  /** The same sound again, with the times of its words. */
  private practice({ times, hasGap }: Practice) {
    if (this.spoken === 0) return;
    const [pieces, words] = [[...this.pieces], [...this.times]];
    for (let time = 1; time < times; time++) {
      this.pause(betweenTimes);
      const shift = this.seconds;
      for (const { word, from } of words) this.times.push({ word, from: from + shift });
      for (const { sound } of pieces) this.push(sound);
    }
    if (hasGap) this.pause(gapFor(this.spoken));
  }

  private pause = (seconds: number) =>
    this.push(new Uint8Array(Math.round((seconds * bytesPerSecond) / 2) * 2));

  private push(sound: Uint8Array) {
    this.pieces.push({ sound, from: this.seconds });
    this.seconds += sound.length / bytesPerSecond;
  }

  wordAt = (seconds: number): number => {
    // The first word is lit from the start, also before the voice draws breath.
    return this.times.findLast(({ from }) => from <= seconds + early)?.word ?? this.times[0]?.word ?? 0;
  };

  /** Null while that part isn't made yet. */
  startOf(word: number): number | null {
    if (word <= 0) return 0;
    const found = this.times.find((one) => one.word >= word);
    return found ? Math.max(0, found.from - early) : this.isDone ? 0 : null;
  }

  drop() {
    this.over.abort();
  }
}
