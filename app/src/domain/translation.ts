/** A sentence in both languages, with the parts that belong together and what each word means by itself. */

import type { Deck, DeckWord } from './deck';
import { bareWord, Dictionary, shortMeaning, sortedFor, type Entry } from './dictionary';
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
  const [french, frenchPieces] = isFrench ? [text, own] : [found.text, phrases.pieces];
  const [english, englishPieces] = isFrench ? [found.text, phrases.pieces] : [text, own];
  const words = wordsOf(french, dictionary).map((part): Meaning => {
    const inside = frenchPieces.filter(({ from, to }) => from < part.to && to > part.from);
    const here = hereOf(
      english,
      englishPieces,
      inside.map(({ phrase }) => phrase),
    );
    const own = meaningsOf(part.word) ?? [];
    // A name stays as it is written.
    const isName = !!here && /^\p{Lu}/u.test(part.word) && bareWord(here) === bareWord(part.word);
    const entries = isName ? [] : sortedFor(dictionary.of(part.word), here);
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
