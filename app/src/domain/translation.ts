/** A sentence in both languages, with the parts that belong together and what each word means by itself. */

import type { Deck, DeckWord } from './deck';
import { bareWord, Dictionary, kindAround, shortMeaning, sortedFor, type Entry } from './dictionary';
import { meaningsOf, partsOf, type Part } from './gloss';
import type { Language } from './language';
import { phrasesOf, type Mark, type Piece } from './phrases';

export type Meaning = Part & {
  phrase: number;
  /** What stands under it: what it means by itself, or else what it is in this sentence. */
  short: string;
  /** The English it became in this sentence, when that is known. */
  here: string | null;
  /** What our own list says about a small word. */
  own: string[];
  entries: Entry[];
  /** Its card in the player's own deck. */
  card: DeckWord | null;
};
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

const longestExpression = 5;
/** Two small words are only one expression when it is one of these. "De la" isn't. */
const smallExpressions = new Set(['parce que', 'quand même', 'tout le']);

/** The parts of a sentence, where a fixed expression such as "bande dessinée" is one. */
export function wordsOf(french: string, dictionary: Dictionary): Part[] {
  const parts = partsOf(french);
  const found: Part[] = [];
  for (let at = 0; at < parts.length;) {
    let count = Math.min(longestExpression, parts.length - at);
    for (; count > 1; count--) {
      const inside = parts.slice(at, at + count);
      const word = french.slice(inside[0].from, inside[count - 1].to);
      const isSmall = count === 2 && inside.every((one) => meaningsOf(one.word));
      if (dictionary.has(word) && (!isSmall || smallExpressions.has(bareWord(word)))) break;
    }
    const [from, to] = [parts[at].from, parts[at + count - 1].to];
    found.push({ from, to, word: french.slice(from, to) });
    at += count;
  }
  return found;
}

/** Parts of French without a meaning of their own here, each once, for the translator. */
export const unknownIn = (french: string, dictionary: Dictionary): string[] => [
  ...new Set(
    wordsOf(french, dictionary)
      .filter(({ word }) => !meaningsOf(word) && !dictionary.has(word))
      .map(({ word }) => word.toLowerCase()),
  ),
];

/** A letter of the font is 0.6 as wide as it is high. */
const letterWidth = 0.6;
/** Where each row starts when words are put in rows of this many letters. */
export function rowStarts(text: string, letters: number): number[] {
  const starts = [0];
  for (const { index, 0: word } of text.matchAll(/\S+/g)) {
    const end = index + word.length;
    if (end - starts.at(-1)! > letters && index > starts.at(-1)!) starts.push(index);
    // A word that is longer than a row goes on in the next.
    while (end - starts.at(-1)! > letters) starts.push(starts.at(-1)! + Math.max(1, letters));
  }
  return starts;
}
export const lettersIn = (width: number, size: number): number =>
  Math.max(1, Math.floor((width + 0.01) / (size * letterWidth)));

/** The largest letters that fit in a box, with rows broken between words. */
export function sizeFor(text: string, width: number, height: number, rowHeight: number): number {
  const longest = Math.max(...text.split(/\s+/).map((word) => word.length));
  for (let size = 20; size > 6; size -= 0.5) {
    const letters = lettersIn(width, size);
    if (longest <= letters && rowStarts(text, letters).length * size * rowHeight <= height) return size;
  }
  return 6;
}

export const rowOf = (size: number): number => Math.round(size * 1.5);
/**
 * The letters for two texts that should be in view together, and how high each may be. They get smaller until both
 * fit. Below the smallest size they scroll instead, and a short one leaves its room to the other.
 */
export function fitBoth(
  texts: [string, string],
  {
    width,
    height,
    largest,
    isBeside,
    steps = 0,
  }: {
    width: number;
    height: number;
    largest: number;
    isBeside: boolean;
    /** So much larger or smaller than what fits, by hand. */
    steps?: number;
  },
): { size: number; heights: [number, number] } {
  const tallAt = (size: number) =>
    texts.map((text) => rowStarts(text, lettersIn(width, size)).length * rowOf(size));
  const isFit = ([one, other]: number[]) => (isBeside ? Math.max(one, other) : one + other) <= height;
  const smallest = Math.min(15, largest);
  let size = largest;
  while (size > smallest && !isFit(tallAt(size))) size = Math.max(smallest, size - 1);
  size += steps * 2;

  const [one, other] = tallAt(size);
  const least = 3 * rowOf(size);
  const half = Math.max(least, isBeside ? height : height / 2);
  const share = (own: number, next: number) => Math.min(own, isBeside ? half : Math.max(half, height - next));
  return { size, heights: [share(one, other), share(other, one)] };
}
/** How far the letters go by hand. With the sizes there are, that is from 9 to 39. */
export const fitSteps = { least: -3, most: 5 };

export function translationOf(
  text: string,
  language: Language,
  found: { text: string; marks: Mark[] },
  single: Map<string, string>,
  dictionary = new Dictionary(),
  deck: Deck | null = null,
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
  const [french, sure] = isFrench ? [text, own] : [found.text, phrases.pieces];
  const parts = wordsOf(french, dictionary);
  const frenchPieces = wholePhrases(french, sure, parts);
  const [english, englishPieces] = isFrench ? [found.text, phrases.pieces] : [text, own];
  const words = parts.map((part): Meaning => {
    const inside = frenchPieces.filter(({ from, to }) => from < part.to && to > part.from);
    const here = hereOf(
      english,
      englishPieces,
      inside.map(({ phrase }) => phrase),
    );
    const own = meaningsOf(part.word) ?? [];
    // A name stays as it is written.
    const isName = !!here && /^\p{Lu}/u.test(part.word) && bareWord(here) === bareWord(part.word);
    const entries = isName ? [] : sortedFor(dictionary.of(part.word), here, kindAround(french, part));
    const alone = single.get(part.word.toLowerCase());
    const short = isName
      ? part.word
      : ((here && own.find((one) => wordIn(one, here))) ??
        own[0] ??
        entries.map((entry) => shortMeaning(entry, part.word, here)).find(Boolean) ??
        (alone && alone !== part.word.toLowerCase() ? alone : (here ?? part.word)));
    // "Répète" is on the card of "répéter".
    const card = deck?.find([part.word, ...entries.map(({ base }) => base)]) ?? null;
    return { ...part, phrase: inside[0]?.phrase ?? -1, short, here, own, entries, card };
  });
  return { french, english, frenchPieces, englishPieces, words };
}

const nots = new Set(['pas', 'plus', 'jamais', 'rien', 'personne', 'guère']);
/**
 * The translator often puts "because" on "que" alone, and "not" on "pas" alone. The rest of an expression gets the
 * same color when nothing else has it, and so does the "ne" that belongs to a "pas".
 */
function wholePhrases(french: string, pieces: Piece[], parts: Part[]): Piece[] {
  const inside = ({ from, to }: { from: number; to: number }) =>
    pieces.filter((one) => one.from < to && one.to > from);
  const more = parts.flatMap((part, at): Piece[] => {
    const { from, to, word } = part;
    const has = inside(part);
    if (has.length === 0 && /^n(?:e|['’])$/i.test(word)) {
      const not = parts.slice(at + 1, at + 5).find((one) => nots.has(bareWord(one.word)));
      const [found] = not ? inside(not) : [];
      return found ? [{ from, to, phrase: found.phrase }] : [];
    }
    return new Set(has.map(({ phrase }) => phrase)).size === 1 ? [{ from, to, phrase: has[0].phrase }] : [];
  });
  const all: Piece[] = [];
  for (const one of [...pieces, ...more].sort((a, b) => a.from - b.from || b.to - a.to)) {
    const last = all.at(-1);
    if (last?.phrase === one.phrase && one.from <= last.to) last.to = Math.max(last.to, one.to);
    else all.push({ ...one });
  }
  return all;
}

/** Small words have to be exactly the same: "his" or "her". */
const wordIn = (one: string, here: string) =>
  bareWord(here)
    .split(/[^\p{L}']+/u)
    .includes(one);

/** The piece of English that some phrases became, when nothing else stands between them. */
function hereOf(english: string, pieces: Piece[], phrases: number[]): string | null {
  const first = pieces.findIndex(({ phrase }) => phrases.includes(phrase));
  const last = pieces.findLastIndex(({ phrase }) => phrases.includes(phrase));
  if (first < 0 || pieces.slice(first, last + 1).some(({ phrase }) => !phrases.includes(phrase))) return null;
  return english.slice(pieces[first].from, pieces[last].to);
}

/** Meanings in a line, for a card to learn. */
export const meaningsIn = ({ short, own, entries, card, word }: Meaning): string => {
  if (card) return card.meaning.replace(/\n/g, ', ');
  const all = own.length > 0 ? own : (entries[0]?.meanings.slice(0, 3) ?? []);
  return all.length > 0 ? all.join(', ') : short === word ? '' : short;
};
