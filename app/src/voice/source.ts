/**
 * Where a voice comes from. The PC is one, and a voice from the internet can be another later: it only has
 * to give the sound and the time of each word, in pieces, as they are made.
 */

import type { Line } from '@/domain/text';

/** Start and end of a word in the text, and its seconds in the sound. */
export type WordTime = [start: number, end: number, from: number, to: number];
export type Piece =
  | { sound: Uint8Array }
  | { words: WordTime[] }
  /** The numbers of the words in the line, with their seconds. */
  | { starts: { word: number; from: number }[] };

export type VoiceSource = {
  /** Says a line. It throws when the voice can't be reached. Most need only the text of it. */
  say(text: string, voice: string, signal: AbortSignal, line?: Line): AsyncIterable<Piece>;
  /** Gets a voice ready before it is needed. */
  prepare(voice: string): Promise<void>;
};

/** The heading of voices from files of the player's own. */
export const ownGroup = 'Your own voices';
export const groups = [
  ownGroup,
  'British men',
  'British women',
  'American men',
  'American women',
  'French women',
  'French men',
] as const;
export type Group = (typeof groups)[number];
export type SourceVoice = { id: string; name: string; accent: string; family: string; group?: Group };

/** The one person of a group, such as "British woman". */
export const oneOf = (group: Group) => (group === ownGroup ? 'your own' : group.replace(/men$/, 'man'));

/** Those that read French. The others read everything else. */
export const isFrenchGroup = (group?: Group) => !!group?.startsWith('French');

/** A line that this voice has no sounds for, such as Japanese. Another voice says only that line. */
export class CantSay extends Error {}
/** Says nothing itself, so each line goes to the iPhone's own voice. */
export const nobody: VoiceSource = {
  async *say() {
    throw new CantSay();
  },
  prepare: () => Promise.resolve(),
};
