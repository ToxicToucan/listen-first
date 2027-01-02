/** How a text of a translation is put in rows, with or without the other language under its words. */

import { useMemo } from 'react';

import type { Language } from '@/domain/language';
import { lettersIn, rowOf, rowStarts, type Translation } from '@/domain/translation';
import { rowAt, rowsWith, tallRowOf, unitsOf, type Placed } from '@/domain/under';

export type Rows = {
  count: number;
  /** How high one is. */
  tall: number;
  /** The row that has this letter. */
  at: (from: number) => number;
  /** The parts of each row, when something stands under them. */
  parts: Placed[][] | null;
};

export function rowsOf(
  text: string,
  found: Translation | null | undefined,
  side: Language,
  width: number,
  size: number,
  hasUnder: boolean,
): Rows {
  if (found && hasUnder && width > 0) {
    const parts = rowsWith(unitsOf(found, side), text, width, size);
    return { count: parts.length, tall: tallRowOf(size), at: (from) => rowAt(parts, from), parts };
  }
  const starts = rowStarts(text, lettersIn(width, size));
  return {
    count: starts.length,
    tall: rowOf(size),
    at: (from) => starts.findLastIndex((start) => start <= from),
    parts: null,
  };
}

export const useRows = (...[text, found, side, width, size, hasUnder]: Parameters<typeof rowsOf>): Rows =>
  useMemo(() => rowsOf(text, found, side, width, size, hasUnder), [text, found, side, width, size, hasUnder]);
