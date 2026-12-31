/** Plays sound that arrives in pieces, without a gap between them. There is one for the iPhone and one for browsers. */

/** Where the sound is: which line, and the seconds into it. */
export type PlayerPlace = {
  line: number;
  seconds: number;
  /** Everything that was added has been heard. */
  isDry: boolean;
};

export type Player = {
  /** Quiet, and empty. The next piece starts a new row. */
  clear(): void;
  /** Adds sound: 16-bit samples, 24,000 a second. `from` is where in the line it starts, in seconds. */
  add(line: number, samples: Uint8Array, from: number): void;
  /** False when a new speed only counts for what is added later. */
  setSpeed(times: number): boolean;
  /** Null before anything is heard. */
  place(): PlayerPlace | null;
  /** Calls when a line was heard to its end. It also comes while the phone is locked. */
  onMoved(listener: () => void): () => void;
  /** Calls when the sound broke off, such as when headphones are taken off. */
  onLost(listener: () => void): () => void;
};
export const sampleRate = 24_000;
export const bytesPerSecond = sampleRate * 2;
