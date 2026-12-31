/**
 * Where a voice comes from. The PC is one, and a voice from the internet can be another later: it only has
 * to give the sound and the time of each word, in pieces, as they are made.
 */

/** Start and end of a word in the text, and its seconds in the sound. */
export type WordTime = [start: number, end: number, from: number, to: number];
export type Piece = { sound: Uint8Array } | { words: WordTime[] };

export type VoiceSource = {
  /** Says a line. It throws when the voice can't be reached. */
  say(text: string, voice: string, signal: AbortSignal): AsyncIterable<Piece>;
  /** Gets a voice ready before it is needed. */
  prepare(voice: string): Promise<void>;
};

export type SourceVoice = { id: string; name: string; accent: string; family: string };

/** A line that this voice has no sounds for, such as Japanese. Another voice says only that line. */
export class CantSay extends Error {}
