/** A sentence in both languages, with the parts that belong together and what each word means by itself. */

import { meaningsOf, partsOf, type Part } from './gloss';
import type { Language } from './language';
import { phrasesOf, type Mark, type Piece } from './phrases';

export type Meaning = Part & { meanings: string[]; phrase: number };
export type Translation = {
  french: string;
  english: string;
  /** Where the phrases are. A phrase has the same number on both sides. */
  frenchPieces: Piece[];
  englishPieces: Piece[];
  /** The French, word by word. */
  words: Meaning[];
};

/** The places that get a mark. */
export const placesToMark = (text: string, language: Language): [number, number][] =>
  language === 'fr'
    ? partsOf(text).map(({ from, to }) => [from, to])
    : [...text.matchAll(/[\p{L}\p{N}]+(?:['’.,-][\p{L}\p{N}]+)*/gu)].map(({ index, 0: word }) => [
        index,
        index + word.length,
      ]);

/** Parts of French without a meaning of their own here, each once, for the translator. */
export const unknownIn = (french: string): string[] => [
  ...new Set(
    partsOf(french)
      .filter(({ word }) => !meaningsOf(word))
      .map(({ word }) => word.toLowerCase()),
  ),
];

/** The largest letters that fit in a box, with rows broken between words. A letter of the font is 0.6 wide. */
export function sizeFor(text: string, width: number, height: number, rowHeight: number): number {
  const words = text.split(/\s+/);
  for (let size = 20; size > 6; size -= 0.5) {
    const most = Math.floor(width / (size * 0.6));
    let [rows, at] = [1, 0];
    for (const { length } of words) {
      if (at > 0 && at + 1 + length > most) [rows, at] = [rows + 1, 0];
      at += length + (at > 0 ? 1 : 0);
    }
    const fits = words.every(({ length }) => length <= most);
    if (fits && rows * Math.round(size * rowHeight) <= height) return size;
  }
  return 6;
}

export function translationOf(
  text: string,
  language: Language,
  found: { text: string; marks: Mark[] },
  single: Map<string, string>,
): Translation {
  const places = placesToMark(text, language);
  const phrases = phrasesOf(places.length, found.text, found.marks);
  // Words of one phrase that stand together get one color, with the space between them.
  const own: Piece[] = [];
  places.forEach(([from, to], at) => {
    const phrase = phrases.words[at];
    if (phrase < 0) return;
    const last = own.at(-1);
    if (last?.phrase === phrase && phrases.words[at - 1] === phrase) last.to = to;
    else own.push({ from, to, phrase });
  });
  const isFrench = language === 'fr';
  const [french, frenchPieces] = isFrench ? [text, own] : [found.text, phrases.pieces];
  const [english, englishPieces] = isFrench ? [found.text, phrases.pieces] : [text, own];
  const meaningOf = (word: string) => {
    const meaning = single.get(word.toLowerCase()) || '?';
    // A name stays as it is written.
    return meaning === word.toLowerCase() ? word : meaning;
  };
  const words = partsOf(french).map((part) => ({
    ...part,
    meanings: meaningsOf(part.word) ?? [meaningOf(part.word)],
    phrase: frenchPieces.find(({ from, to }) => part.from >= from && part.to <= to)?.phrase ?? -1,
  }));
  return { french, english, frenchPieces, englishPieces, words };
}
