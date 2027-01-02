/** A word that was tapped on Translate. It is lit together with what it is in the other language. */

import type { Language } from './language';
import { placesToMark, type Meaning, type Translation } from './translation';

type Range = { from: number; to: number };

/** A word that can be tapped. English opens the meanings of the French it stands for, or none when that isn't known. */
export type Tap = Range & {
  side: Language;
  word: Meaning | null;
  /** The word of an expression that was tapped. */
  inside?: Meaning;
};
/** The one that is lit. In a whole text it has the number of its line. */
export type Tapped = { found: Translation; tap: Tap; line?: number };

const piecesOn = (found: Translation, side: Language) =>
  side === 'fr' ? found.frenchPieces : found.englishPieces;

/** What a place on one side is on the other. */
export function matchOf(found: Translation, side: Language, place: Range): Range[] {
  const phrases = piecesOn(found, side)
    .filter(({ from, to }) => from < place.to && to > place.from)
    .map(({ phrase }) => phrase);
  return piecesOn(found, side === 'fr' ? 'en' : 'fr')
    .filter(({ phrase }) => phrases.includes(phrase))
    .map(({ from, to }) => ({ from, to }));
}

export function tapsOn(found: Translation, side: Language): Tap[] {
  if (side === 'fr')
    return found.words.flatMap((word): Tap[] =>
      word.inside.length === 0
        ? [{ from: word.from, to: word.to, side, word }]
        : word.inside.map((inside) => ({ from: inside.from, to: inside.to, side, word, inside })),
    );
  return placesToMark(found.english, 'en').map(([from, to]) => {
    const own = matchOf(found, 'en', { from, to });
    const words = found.words.filter((word) => own.some((one) => one.from < word.to && one.to > word.from));
    // "Is lost" is two words in French. The one that means just this comes first, and then the longest.
    const name = found.english.slice(from, to).toLowerCase();
    const best = [...words].sort((a, b) => b.word.length - a.word.length);
    return {
      from,
      to,
      side,
      word: best.find(({ short }) => short.toLowerCase() === name) ?? best[0] ?? null,
    };
  });
}

const phraseOf = (found: Translation, { side, from }: Tap) =>
  piecesOn(found, side).find((one) => one.from <= from && from < one.to)?.phrase;

/** What the tapped word lights on one side: all that has its color. A plain word is lit by itself. */
export function tapLight({ found, tap }: Tapped, side: Language): Range[] {
  const phrase = phraseOf(found, tap);
  if (phrase !== undefined) return piecesOn(found, side).filter((one) => one.phrase === phrase);
  return tap.side === side ? [tap] : [];
}

/** The letter where what is lit starts on this side, so the voice can start there. */
export const startOn = (one: Tapped, side: Language): number =>
  one.tap.side === side ? one.tap.from : (tapLight(one, side)[0]?.from ?? 0);

/** What is said of it, as it is in the sentence: in English all that stands together and is lit, as "comic book". */
export function soundOf({ found, tap }: Tapped): string {
  if (tap.side === 'fr' && tap.word) return tap.word.word;
  const text = tap.side === 'fr' ? found.french : found.english;
  let { from, to } = tap;
  for (const one of tapLight({ found, tap }, tap.side)) {
    if (one.from <= to && one.to >= from) [from, to] = [Math.min(from, one.from), Math.max(to, one.to)];
  }
  return text.slice(from, to);
}

/** If what is tapped is lit already. */
export function isLit(one: Tapped | null, { found, tap, line }: Tapped): boolean {
  if (one?.found !== found || one.line !== line) return false;
  const phrase = phraseOf(found, tap);
  return phrase !== undefined
    ? phraseOf(found, one.tap) === phrase
    : one.tap.side === tap.side && one.tap.from === tap.from;
}
