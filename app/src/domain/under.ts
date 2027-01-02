/**
 * A text with the words of the other language under its own: in the French what each part became in the English, and
 * in the English the French it came from. Nothing stands under what has no sure match.
 */

import type { Language } from './language';
import { lettersIn, rowOf, rowStarts, type Translation } from './translation';

/** A part of the text that stays together, with the signs around it. */
export type Unit = {
  from: number;
  to: number;
  under: string;
  /** Nothing stands between it and the one before, as in "d'amour". */
  isTight: boolean;
};

const sidesOf = (found: Translation, side: Language) =>
  side === 'fr'
    ? { text: found.french, pieces: found.frenchPieces, other: found.english, others: found.englishPieces }
    : { text: found.english, pieces: found.englishPieces, other: found.french, others: found.frenchPieces };

export function unitsOf(found: Translation, side: Language): Unit[] {
  const { text, pieces, other, others } = sidesOf(found, side);
  const starts: number[] = [];
  for (const { index: from, 0: word } of text.matchAll(/\S+/g)) {
    // A phrase of several words is one part.
    if (!pieces.some((one) => one.from < from && from < one.to)) starts.push(from);
    for (const one of pieces) {
      const isInside = one.from > from && one.from < from + word.length;
      // Only signs before it, as in "(la": they stay with it.
      if (isInside && /[\p{L}\p{N}]/u.test(text.slice(from, one.from))) starts.push(one.from);
    }
  }
  const units = starts.map((from, at) => {
    const part = text.slice(from, starts[at + 1] ?? text.length);
    const piece = pieces.find((one) => one.from >= from && one.from < from + part.length);
    return {
      from,
      to: from + part.trimEnd().length,
      phrase: piece?.phrase ?? -1,
      isTight: from > 0 && !/\s/.test(text[from - 1]),
    };
  });
  return units.map((unit) => {
    const same = units.filter(({ phrase }) => phrase === unit.phrase);
    // "Ne" and "pas" are both "not", and it stands once, under the longer one.
    const longest = same.reduce((one, next) => (next.to - next.from >= one.to - one.from ? next : one));
    const isHere = unit.phrase >= 0 && unit === longest;
    const words = isHere ? others.filter(({ phrase }) => phrase === unit.phrase) : [];
    return {
      from: unit.from,
      to: unit.to,
      isTight: unit.isTight,
      under: words.map(({ from, to }) => other.slice(from, to)).join(' … '),
    };
  });
}

/** The letters under a word are smaller, but never too small to read. */
export const smallOf = (size: number): number => Math.max(9, Math.round(size * 0.74));
/** The room one row takes with the words under it. */
export const tallRowOf = (size: number): number => rowOf(size) + Math.round(smallOf(size) * 1.45);

const letter = 0.6;
export type Placed = Unit & { left: number };

/** Puts the parts in rows. `left` is the room before each. A part that is wider than a row goes on in the next. */
export function rowsWith(units: Unit[], text: string, width: number, size: number): Placed[][] {
  const small = smallOf(size);
  const rows: Placed[][] = [[]];
  let used = 0;
  const widthOf = ({ from, to, under }: Unit) =>
    // With a letter of room after it, or "of" and "love" would be one word.
    Math.max((to - from) * size * letter, under ? (under.length + 1) * small * letter : 0);
  const pieces = units.flatMap((unit) => {
    if (widthOf(unit) <= width) return [unit];
    const own = text.slice(unit.from, unit.to);
    const tops = rowStarts(own, lettersIn(width, size));
    const unders = unit.under ? rowStarts(unit.under, lettersIn(width, small) - 1) : [];
    return Array.from({ length: Math.max(tops.length, unders.length) }, (_, at): Unit => {
      const start = unit.from + (tops[at] ?? own.length);
      const end = unit.from + (tops[at + 1] ?? own.length);
      return {
        from: start,
        to: start + text.slice(start, end).trimEnd().length,
        under: unders[at] === undefined ? '' : unit.under.slice(unders[at], unders[at + 1]).trim(),
        isTight: at === 0 && unit.isTight,
      };
    });
  });
  for (const unit of pieces) {
    const own = widthOf(unit);
    const isFirst = rows.at(-1)!.length === 0;
    const left = isFirst || unit.isTight ? 0 : size * letter;
    if (!isFirst && used + left + own > width + 0.01) {
      rows.push([{ ...unit, left: 0 }]);
      used = own;
    } else {
      rows.at(-1)!.push({ ...unit, left });
      used += left + own;
    }
  }
  return rows;
}
/** The row that has this letter of the text. */
export const rowAt = (rows: Placed[][], from: number): number =>
  rows.findLastIndex(([first]) => first !== undefined && first.from <= from);
