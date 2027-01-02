/**
 * Gives a sentence its colors. Every word of the French has one, over the same letters in the sentence and in the
 * line that goes word by word. What it became in the English has the same color, as far as that is known.
 */

import { meaningsOf, type Part } from './gloss';
import type { Piece } from './phrases';

type Range = { from: number; to: number };
/** What belongs together has one number, in the order of the French. */
export type Groups = {
  frenchPieces: Piece[];
  englishPieces: Piece[];
  /** Parts that only go along with the word after them, such as "la" when "la vie" became "life". */
  along: Set<Part>;
};

const isOver = (one: Range, other: Range) => one.from < other.to && one.to > other.from;
const bare = (word: string) => word.toLowerCase().replace(/’/g, "'");
const nots = new Set(['pas', 'plus', 'jamais', 'rien', 'personne', 'guère']);
const articles = new Set(["l'", "d'", 'le', 'la', 'les', 'un', 'une', 'des', 'du', 'de']);

/** If an English word is a form of this one: "repeats" of "repeat". */
const isForm = (word: string, base: string) =>
  word === base ||
  (base === 'be' && ['is', 'are', 'was', 'were', 'been'].includes(word)) ||
  (base.length >= 4 && word.length - base.length <= 3 && word.startsWith(base));

export function groupsOf(
  { french, english, parts }: { french: string; english: string; parts: Part[] },
  found: { frenchPieces: Piece[]; englishPieces: Piece[] },
  /** What a word can be in English. */
  meaningsFor: (part: Part) => string[],
): Groups {
  const pieces = [...found.englishPieces];
  // Phrases that share an expression are one: "bande dessinée" is both "comic" and "book".
  const home = new Map<number, number>();
  const rootOf = (phrase: number): number => {
    const up = home.get(phrase) ?? phrase;
    return up === phrase ? phrase : rootOf(up);
  };
  const phraseOf = new Map<Part, number>();
  for (const part of parts) {
    const inside = found.frenchPieces.filter((one) => isOver(one, part));
    if (inside.length === 0) continue;
    for (const { phrase } of inside) home.set(rootOf(phrase), rootOf(inside[0].phrase));
    phraseOf.set(part, inside[0].phrase);
  }
  let count = 1 + Math.max(-1, ...[...found.frenchPieces, ...pieces].map(({ phrase }) => phrase));

  const tokens = [...english.matchAll(/[\p{L}\p{N}]+(?:['’.,-][\p{L}\p{N}]+)*/gu)].map(
    ({ index, 0: word }) => ({
      from: index,
      to: index + word.length,
      word: bare(word),
    }),
  );
  const isFree = (range: Range) => !pieces.some((one) => isOver(one, range));
  /** The places in the English that no other word has, where this one could be. */
  const placesOf = (part: Part): Range[] => {
    const all = [bare(part.word), ...meaningsFor(part).map((one) => one.toLowerCase())].map((one) =>
      one.split(' '),
    );
    return tokens.flatMap((first, at) => {
      const fits = all.filter((words) =>
        words.every((word, next) => tokens[at + next] && isForm(tokens[at + next].word, word)),
      );
      if (fits.length === 0) return [];
      const last = tokens[at + Math.max(...fits.map(({ length }) => length)) - 1];
      const range = { from: first.from, to: last.to };
      return isFree(range) ? [range] : [];
    });
  };
  const pair = (part: Part, { from, to }: Range) => {
    phraseOf.set(part, count);
    pieces.push({ from, to, phrase: count++ });
  };

  const along = new Set<Part>();
  // From the end, because "de la vie" goes along one word after the other.
  for (let at = parts.length - 1; at >= 0; at--) {
    const part = parts[at];
    if (phraseOf.has(part)) continue;
    const word = bare(part.word);
    if (word === 'ne' || word === "n'") {
      const not = parts.slice(at + 1, at + 5).find((one) => nots.has(bare(one.word)) && phraseOf.has(one));
      if (not) phraseOf.set(part, phraseOf.get(not)!);
      continue;
    }
    const next = parts[at + 1];
    const phrase = next && phraseOf.get(next);
    if (phrase === undefined || !/^\s*$/.test(french.slice(part.to, next.from))) continue;
    const start = Math.min(
      ...pieces.filter((one) => rootOf(one.phrase) === rootOf(phrase)).map(({ from }) => from),
    );
    const before = placesOf(part).find(({ to }) => to <= start && /^\s*$/.test(english.slice(to, start)));
    if (before) pair(part, before);
    else if (articles.has(word) && start < Infinity) {
      phraseOf.set(part, phrase);
      along.add(part);
    }
  }

  // What is left on both sides and means the same belongs together, when there are as many of it here as there.
  for (const part of parts) {
    if (phraseOf.has(part)) continue;
    const same = parts.filter((one) => !phraseOf.has(one) && bare(one.word) === bare(part.word));
    const places = placesOf(part);
    if (places.length === same.length) same.forEach((one, at) => pair(one, places[at]));
  }
  // The rest has a color of its own, and nothing in the English has it.
  for (const part of parts) if (!phraseOf.has(part)) phraseOf.set(part, count++);

  // "Life" can also have become "the life".
  for (const { from, to, word } of tokens) {
    if (!['the', 'a', 'an'].includes(word) || !isFree({ from, to })) continue;
    const next = pieces.find((one) => one.from > to && /^\s*$/.test(english.slice(to, one.from)));
    if (next) pieces.push({ from, to, phrase: next.phrase });
  }

  const numbers = new Map<number, number>();
  const numberOf = (phrase: number) => {
    const root = rootOf(phrase);
    if (!numbers.has(root)) numbers.set(root, numbers.size);
    return numbers.get(root)!;
  };
  const numbered = (all: Piece[]) =>
    all
      .map(({ from, to, phrase }) => ({ from, to, phrase: numberOf(phrase) }))
      .sort((a, b) => a.from - b.from);
  const frenchPieces = joined(
    french,
    numbered(parts.map((part) => ({ from: part.from, to: part.to, phrase: phraseOf.get(part)! }))),
  );
  return { frenchPieces, englishPieces: joined(english, numbered(pieces)), along };
}

/** Neighbors of one color are one piece, with the space between them. */
function joined(text: string, pieces: Piece[]): Piece[] {
  const all: Piece[] = [];
  for (const one of pieces) {
    const last = all.at(-1);
    if (last?.phrase === one.phrase && /^\s*$/.test(text.slice(last.to, one.from))) last.to = one.to;
    else all.push({ ...one });
  }
  return all;
}

/** Our own list comes first, and then the first meanings of a dictionary. */
export const plainMeanings = (word: string, others: string[]): string[] => [
  ...(meaningsOf(word) ?? []),
  ...others
    .flatMap((meaning) => meaning.replace(/\([^)]*\)/g, '').split(/[;,]/))
    .map((one) => one.trim().replace(/^to /i, ''))
    .filter((one) => one !== '' && one.split(' ').length <= 4),
];
