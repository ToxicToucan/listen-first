/** A whole text in both languages: each line of it on both sides, and what is lit there. */

import type { Language } from './language';
import { wordsOf, type Line } from './text';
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
export function startingAt(line: Line, letter: number): Line {
  const first = wordAt(line, letter);
  return { ...line, words: line.words.map((word, at) => (at < first ? { ...word, say: '' } : word)) };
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
  if (!found) return [];
  const [here, there] =
    side === 'fr' ? [found.frenchPieces, found.englishPieces] : [found.englishPieces, found.frenchPieces];
  const phrases = there.filter(({ from, to }) => from < own.to && to > own.from).map(({ phrase }) => phrase);
  return here.filter(({ phrase }) => phrases.includes(phrase)).map(({ from, to }) => ({ from, to }));
}
