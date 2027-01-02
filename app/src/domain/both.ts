/** A whole text in both languages: each line of it on both sides, and what is lit there. */

import { partHeard } from './heard';
import type { Language } from './language';
import { wordsOf, type Line } from './text';
import { matchOf } from './taps';
import type { Translation } from './translation';

type Range = { from: number; to: number };

const others = new WeakMap<Translation, Line>();

/** A line as it stands on one side. Null while the translation isn't there. */
export function lineOn(side: Language, line: Line, found: Translation | null | undefined): Line | null {
  if (line.language === side) return line;
  if (!found) return null;
  const known = others.get(found);
  if (known) return known;
  const text = side === 'fr' ? found.french : found.english;
  const other: Line = { ...line, id: `${line.id} ${side}`, text, language: side, words: wordsOf(text, side) };
  // The recording is only of the text itself.
  delete other.heard;
  others.set(found, other);
  return other;
}

/** The number of the word at this letter of a line. */
export const wordAt = ({ words }: Line, letter: number): number =>
  Math.max(
    0,
    words.findIndex(({ to }) => to > letter),
  );
/** The same line, with nothing said before the word at this letter. */
export const startingAt = (line: Line, letter: number): Line => only(line, wordAt(line, letter), Infinity);
/** In a recording, only the sound of these words is played. */
function only(line: Line, first: number, last: number): Line {
  const words = line.words.map((word, at) => (at < first || at > last ? { ...word, say: '' } : word));
  const end = Math.min(last, words.length - 1);
  const isPart = first > 0 || end < words.length - 1;
  return { ...line, words, heard: line.heard && isPart ? partHeard(line.heard, first, end) : line.heard };
}

/** The same line, with only the words said that touch this part of it. */
export function within(line: Line, from: number, to: number): Line {
  const first = line.words.findIndex((word) => word.to > from);
  const last = line.words.findLastIndex((word) => word.from < to);
  return first < 0 || last < first
    ? { ...line, words: line.words.map((word) => ({ ...word, say: '' })) }
    : only(line, first, last);
}

/** Where each line starts in a whole text, in letters, and last where it ends. */
export function lettersOf(lines: Line[]): number[] {
  const all = [0];
  for (const { text } of lines) all.push(all[all.length - 1] + Math.max(1, text.length));
  return all;
}
/** The line at this part of a whole text, from 0 to 1, and the part of that line. */
export function placeOf(letters: number[], share: number): { line: number; part: number } {
  const at = Math.min(1, Math.max(0, share)) * letters[letters.length - 1];
  const line = letters.findLastIndex((start, number) => start <= at && number < letters.length - 1);
  return { line, part: (at - letters[line]) / (letters[line + 1] - letters[line]) };
}

/** What is lit on one side while this word of the line is said on `said`. On the other side it is what that word became. */
export function litOn(
  side: Language,
  said: Language,
  word: number,
  line: Line,
  found: Translation | null | undefined,
): Range[] {
  const own = lineOn(said, line, found)?.words[word];
  if (!own) return [];
  if (side === said) return [{ from: own.from, to: own.to }];
  return found ? matchOf(found, said, own) : [];
}
