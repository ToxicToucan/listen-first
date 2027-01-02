/** A sentence in both languages, with the parts that belong together and what each word means by itself. */

import { usual, wholeWord } from './known';
import { nameOf, type Deck, type DeckWord } from './deck';
import {
  bareWord,
  Dictionary,
  kindAround,
  shortMeaning,
  shortMeanings,
  sortedFor,
  isSaid,
  type Entry,
} from './dictionary';
import { literalOf, meaningsOf, partsOf, whole, type Part } from './gloss';
import { inForm } from './english-forms';
import { knownForm, noLiteral, wordsOf } from './expressions';
import { groupsOf, plainMeanings } from './groups';
import type { Language } from './language';
import { phrasesOf, type Mark, type Piece } from './phrases';

export type Meaning = Part & {
  phrase: number;
  /** What it literally means, in its own form. Only a name comes from the translation. */
  short: string;
  /** The English it became in this sentence, when that is known. */
  here: string | null;
  /** What our own list says about a small word. */
  own: string[];
  entries: Entry[];
  /** Its card in the player's own deck. */
  card: DeckWord | null;
  /** Its cards in the decks after that one. */
  more: DeckWord[];
  /** The place of the first deck that has it and shows a line under its words. Each place has its own line. */
  line: number | null;
  /** The words of an expression, each by itself. */
  inside: Meaning[];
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

/** "Machine to to wash" has one "to" too many. */
const once = (text: string) => text.replace(/\b(\w+) (?=\1\b)/g, '');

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
    tallOf = (at, size) => rowStarts(texts[at], lettersIn(width, size)).length * rowOf(size),
  }: {
    width: number;
    height: number;
    largest: number;
    isBeside: boolean;
    /** So much larger or smaller than what fits, by hand. */
    steps?: number;
    /** How high one of them is with letters of this size. */
    tallOf?: (at: number, size: number) => number;
  },
): { size: number; heights: [number, number] } {
  const tallAt = (size: number) => texts.map((_, at) => tallOf(at, size));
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
  decks: Deck[] = [],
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
  const [french, english] = isFrench ? [text, found.text] : [found.text, text];
  const parts = wordsOf(french, dictionary);
  const [mine, theirs] = isFrench ? [own, phrases.pieces] : [phrases.pieces, own];
  const { frenchPieces, englishPieces, along } = groupsOf(
    { french, english, parts },
    { frenchPieces: mine, englishPieces: theirs },
    ({ word }) => {
      const alone = single.get(word.toLowerCase());
      const meanings = dictionary.of(word).flatMap((entry) => entry.meanings.slice(0, 3));
      return plainMeanings(word, alone ? [alone, ...meanings] : meanings);
    },
  );
  const meaningOf = (part: Part, isInside = false): Meaning => {
    const phrase = frenchPieces.find(({ from, to }) => from <= part.from && part.to <= to)?.phrase ?? -1;
    const here = along.has(part) || isInside ? null : hereOf(english, englishPieces, phrase);
    const own = meaningsOf(part.word) ?? [];
    // A name stays as it is written.
    const isName = !!here && /^\p{Lu}/u.test(part.word) && bareWord(here) === bareWord(part.word);
    const around = kindAround(french, part, (word) => dictionary.of(word).map(({ kind }) => kind));
    const entries = isName
      ? []
      : sortedFor(dictionary.of(isInside ? knownForm(part.word, dictionary) : part.word), here, around);
    const mine = literalOf(part.word, french, part) ?? [];
    const alone = single.get(part.word.toLowerCase());
    // "La Chine" is a country, and no form of "chiner".
    const isProper =
      part.from > parts[0].from &&
      /^\p{Lu}/u.test(part.word) &&
      mine.length === 0 &&
      !(here && entries.some((entry) => isSaid(entry, here)));
    const meant = (all: Entry[]) => {
      for (const entry of all) {
        const meaning = shortMeaning(entry, part.word, here);
        if (!meaning) continue;
        // "Rouges" are red, and no "reds".
        const isLike =
          entry.kind === 'n' && all.some((one) => one.kind === 'a' && one.meanings[0] === meaning);
        return isLike ? meaning : inForm(meaning, entry, part.word, french, part.from);
      }
    };
    /**
     * What it means by itself. The sentence only picks among its meanings, and no word of the translation gets in.
     * Only a name can, such as "China", because it has no other meaning. What nobody knows stays as it is.
     */
    const fits = here && mine.find((meaning) => wordIn(meaning, here));
    // "Le chat entre" isn't "between".
    const isPicked = (one: Entry) => 'nva'.includes(one.kind) && isSaid(one, here!);
    const sizeOf = (text: string) => text.replace(/^to /, '').split(' ').length;
    const other =
      here && !fits && mine.length > 0
        ? entries
            .filter(isPicked)
            .map((one) => meant([one]))
            .find((one) => one && sizeOf(one) <= sizeOf(here))
        : undefined;
    const name = here && /^\p{Lu}\S*$/u.test(here) ? here : part.word;
    const literal = isProper ? name : fits || other || (mine[0] ?? meant(entries) ?? alone);
    // An expression is said word for word too, and its popup has what it really means.
    const all = partsOf(part.word);
    const inside =
      all.length < 2
        ? []
        : all.map((one) =>
            meaningOf({ word: one.word, from: one.from + part.from, to: one.to + part.from }, true),
          );
    const short = isName
      ? part.word
      : (noLiteral[bareWord(part.word)] ??
        (inside.length > 0 &&
        inside.every(
          ({ short, word, entries }) => entries.length > 0 || short !== word || /^\p{Lu}|^\p{N}/u.test(word),
        )
          ? once(inside.map(({ short }) => short).join(' '))
          : null) ??
        literal ??
        part.word);
    // "Répète" is on the card of "répéter".
    const cards = cardsOf(part.word, entries, around, decks);
    return { ...part, phrase, short, here, own, entries, ...cards, inside };
  };
  const words = parts.map((part) => meaningOf(part));
  return { french, english, frenchPieces, englishPieces, words };
}

/** The card of the first deck that has one, and what the decks after it have about the same word. */
function cardsOf(word: string, entries: Entry[], around: 'n' | 'v' | null, decks: Deck[]) {
  // "Est" is "être", unless the words around it say that it is the east.
  const verb = around === 'n' && word.length > 2 ? undefined : usual[bareWord(word)];
  const kind = verb ? 'v' : entries[0]?.kind;
  const isSure = around !== null || !!verb;
  const bases = (isSure ? entries.filter((one) => one.kind === kind) : entries).map(({ base }) => base);
  const names = verb ? [verb] : [wholeWord(word) ?? word, ...bases];
  const at = decks.findIndex((deck) => deck.find(names, kind));
  const card = decks[at]?.find(names, kind) ?? null;
  const others = card
    ? decks.map((deck, place) => (place > at ? deck.find(namesOf(card, names), kind) : null))
    : [];
  const line = decks.findIndex(({ file }, place) => !file.isPlain && (place === at || !!others[place]));
  return { card, more: others.filter((one) => one !== null), line: line < 0 ? null : line };
}
/** What another card about the same word can be called. */
const namesOf = (card: DeckWord, names: string[]) => [
  ...names.filter((name) => card.forms.some((form) => bareWord(form) === bareWord(name))),
  nameOf(card),
];

/** Small words have to be exactly the same: "his" or "her". */
const wordIn = (one: string, here: string) => ` ${wordsOnly(here)} `.includes(` ${wordsOnly(one)} `);
const wordsOnly = (text: string) => bareWord(text).replace(/[^\p{L}\p{N}']+/gu, ' ');

/** The English of a phrase, when nothing else stands in the middle of it. */
function hereOf(english: string, pieces: Piece[], phrase: number): string | null {
  const first = pieces.findIndex((one) => one.phrase === phrase);
  const last = pieces.findLastIndex((one) => one.phrase === phrase);
  if (first < 0 || pieces.slice(first, last + 1).some((one) => one.phrase !== phrase)) return null;
  return english.slice(pieces[first].from, pieces[last].to);
}

/** Meanings in a line, for a card to learn. */
export const meaningsIn = ({ short, own, entries, card, word }: Meaning): string => {
  if (card) return card.meaning.replace(/\n/g, ', ');
  const all = own.length > 0 ? own : (entries[0]?.meanings.slice(0, 3) ?? []);
  return all.length > 0 ? all.join(', ') : short === word ? '' : short;
};

/** A word in one short line, as in the popup of an expression: "d'" is "de", and means "of". */
export function briefOf({ word, short, own, entries }: Meaning): { base: string | null; text: string } {
  const isShort = /^(\p{L}+)['’]$/u.exec(word.toLowerCase());
  const base = isShort ? whole[isShort[1]] : entries[0]?.base;
  const plainOnes = literalOf(word, '', { from: 0, to: 0 }) ?? [];
  const more =
    own.length > 0
      ? own
      : [...plainOnes, ...entries.slice(0, 1).flatMap((entry) => shortMeanings(entry, word))];
  // Two plain ones say it at a glance. All of them are one tap away.
  const plain = more.filter((one) => one.replace(/^to /, '').split(' ').length < 3);
  const all = [short, ...plain].filter((one, at, each) => one !== word && each.indexOf(one) === at);
  return { base: base && base !== bareWord(word) ? base : null, text: all.slice(0, 2).join(', ') || short };
}

/** A word of a deck by itself, with all that the dictionary knows. */
/** `others` are the decks that could say more about it. */
export function wordAlone(card: DeckWord, dictionary: Dictionary, others: Deck[] = []): Meaning {
  const name = nameOf(card);
  const kind = card.kinds?.find((one) => one !== 'other');
  const more = others.map((deck) => deck.find([name], kind)).filter((one) => one !== null);
  const { words } = translationOf(name, 'fr', { text: '', marks: [] }, new Map(), dictionary);
  const [first] = words;
  return words.length === 1
    ? { ...first, card, more }
    : {
        word: name,
        from: 0,
        to: name.length,
        phrase: -1,
        short: card.meaning,
        here: null,
        own: [],
        entries: [],
        card,
        more,
        line: null,
        inside: words,
      };
}
