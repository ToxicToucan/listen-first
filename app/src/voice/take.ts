/** One line as a voice said it: its sound and the time of each word. It fills up while it plays. */

import { speechOf, type Line } from '@/domain/text';

import { bytesPerSecond } from './player.types';
import type { VoiceSource } from './source';

/** The light goes on a little early. Seeing a word after hearing it feels late, and before it doesn't. */
const early = 0.04;

export class Take {
  readonly pieces: { sound: Uint8Array; from: number }[] = [];
  seconds = 0;
  isDone = false;
  problem: unknown = null;
  /** When each word starts, in order. */
  private readonly times: { word: number; from: number }[] = [];
  private readonly over = new AbortController();

  constructor(source: VoiceSource, voice: string, line: Line, tell: () => void) {
    void this.fill(source, voice, line, tell);
  }

  private async fill(source: VoiceSource, voice: string, line: Line, tell: () => void) {
    const { text, wordAt } = speechOf(line.words);
    try {
      if (text) {
        for await (const piece of source.say(text, voice, this.over.signal)) {
          if (this.over.signal.aborted) return;
          if ('words' in piece) {
            this.time(piece.words.map(([start, , from]) => ({ word: wordAt(start), from })));
          } else {
            this.push(piece.sound);
            tell();
          }
        }
      }
      if (line.rest > 0) this.push(new Uint8Array(Math.round((line.rest * bytesPerSecond) / 2) * 2));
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
