/**
 * What holds for more than one page: an order that was picked once, headers that come back on every page, and
 * parts that are never read. Nothing is hidden by it. What isn't read is dimmed on the page.
 */

import {
  guessOrder,
  readingOf,
  type Area,
  type Box,
  type Page,
  type PageLine,
  type Reading,
  type Row,
} from './pages';
import type { Line } from './text';

/** The same words, whatever number stands in them, as in "Chapter 3 · 45". */
export const sameText = (text: string): string =>
  text
    .toLowerCase()
    .replace(/\d+/g, '#')
    .replace(/[^\p{L}\p{N}#]+/gu, ' ')
    .trim();

const textOf = (row: Row) => row.words.map(({ text }) => text).join(' ');

/**
 * A header can have the number of the page at either end. Numbers inside it are part of its words, and so are all
 * of them in large letters: "Chapter 2" and "Chapter 3" aren't one header.
 */
function headerText(row: Row, usual: number): string {
  const text = textOf(row).toLowerCase();
  if (row.h > usual * 1.25) return text;
  if (/^\W*(?:page\s*)?\d+(?:\s*(?:of|\/)\s*\d+)?\W*$/.test(text)) return '#';
  return text.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ');
}

const usualHeight = ({ rows }: Page) =>
  rows.map(({ h }) => h).sort((a, b) => a - b)[Math.floor(rows.length / 2)] ?? 0;

/** Finds the headers and footers of a file, by the rows near an edge that come back at one height. */
export class Headers {
  private readonly seen = new Map<string, { page: number; at: number }[]>();
  private count = 0;

  add(page: Page) {
    const number = this.count++;
    const usual = usualHeight(page);
    page.rows.forEach((row) => {
      const at = placeOf(row, page);
      if (at === null) return;
      const key = headerText(row, usual);
      if (!key) return;
      const before = this.seen.get(key);
      if (before) before.push({ page: number, at });
      else this.seen.set(key, [{ page: number, at }]);
    });
  }

  /** The rows of a page that also stand on another page. Left and right pages can take turns. */
  on(page: Page): Set<number> {
    const usual = usualHeight(page);
    const found = page.rows.flatMap((row, number) => {
      const at = placeOf(row, page);
      const others = this.seen.get(headerText(row, usual)) ?? [];
      const pages = new Set(
        others.filter((one) => at !== null && Math.abs(one.at - at) < 0.02).map((one) => one.page),
      );
      return pages.size > 1 ? [number] : [];
    });
    return new Set(found);
  }
}
/** From 0 at the top to 1 at the bottom, or null in the middle of the page. */
function placeOf(row: Row, page: Page): number | null {
  const at = (row.y + row.h / 2) / page.height;
  return at < 0.14 || at > 0.86 ? at : null;
}

/** Without the headers, in the order that is guessed for the rest. */
export function withoutHeaders(page: Page, reading: Reading, headers: Set<number>): Reading {
  if (headers.size === 0 || reading.comic) return reading;
  const areas = reading.areas.flatMap((area) => {
    const own = area.rows.filter((row) => !headers.has(row));
    if (own.length === area.rows.length || own.length === 0) return [area];
    const out = area.rows.filter((row) => headers.has(row));
    return [own, out].map((rows) => ({ ...around(rows.map((row) => page.rows[row])), rows }));
  });
  const isHeader = (area: number) => areas[area].rows.every((row) => headers.has(row));
  return { ...reading, areas, order: guessOrder(areas, page).filter((area) => !isHeader(area)) };
}

/** How much of the width of two boxes is the same, from 0 to 1. */
function alike(a: Box, b: Box): number {
  const both = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  return both <= 0 ? 0 : both / (Math.max(a.x + a.w, b.x + b.w) - Math.min(a.x, b.x));
}

/**
 * The order that was picked on one page, for another. Each column goes where the one at the same side of the
 * picked page went, and is left out when that was. What stands nowhere like it keeps its guessed place.
 */
export function readingLike(
  page: Page,
  picked: { page: Page; reading: Reading },
  own = readingOf(page),
): Reading {
  const { areas } = own;
  const { reading } = picked;
  const across = page.width / picked.page.width;
  const rankOf = areas.map((area) => {
    const [best] = reading.areas
      .map((one, at) => ({ at, how: alike(area, { ...one, x: one.x * across, w: one.w * across }) }))
      // Of two that stand under each other, the one that was picked counts.
      .sort(
        (a, b) =>
          b.how - a.how || Number(reading.order.includes(b.at)) - Number(reading.order.includes(a.at)),
      );
    return best && best.how > 0.6 ? reading.order.indexOf(best.at) : null;
  });
  const known = own.order
    .filter((area) => rankOf[area] !== null && rankOf[area]! >= 0)
    .sort((a, b) => rankOf[a]! - rankOf[b]! || areas[a].y - areas[b].y);
  for (const area of own.order) {
    if (rankOf[area] !== null) continue;
    // In front of the first one that stands lower on the page.
    const next = known.findIndex((one) => areas[one].y > areas[area].y);
    known.splice(next < 0 ? known.length : next, 0, area);
  }
  return { ...own, order: known };
}

/** The page whose picks a later one follows: the last before it that was meant for the pages after it. */
export const pickedFor = <T extends { reading: Reading }>(pages: T[], number: number): T | undefined =>
  pages.slice(0, number).findLast(({ reading }) => reading.picked === 'after');

/** Everything in a box that was drawn becomes one column, and the others lose it. */
export function withBox(page: Page, reading: Reading, box: Box): Reading {
  const inside = page.rows
    .map((row, number) => ({ row, number }))
    .filter(({ row }) => {
      const middle = row.y + row.h / 2;
      const wide = Math.min(row.x + row.w, box.x + box.w) - Math.max(row.x, box.x);
      return middle > box.y && middle < box.y + box.h && wide > row.w * 0.5;
    })
    .sort((a, b) => a.row.y - b.row.y || a.row.x - b.row.x)
    .map(({ number }) => number);
  if (inside.length === 0) return reading;
  const taken = new Set(inside);
  const areas: Area[] = [];
  const newPlace = reading.areas.map(({ rows }) => {
    const left = rows.filter((row) => !taken.has(row));
    if (left.length === 0) return -1;
    return areas.push({ ...around(left.map((row) => page.rows[row])), rows: left }) - 1;
  });
  areas.push({ ...around(inside.map((row) => page.rows[row])), rows: inside });
  const order = reading.order.map((area) => newPlace[area]).filter((area) => area >= 0);
  return { ...reading, areas, order: [...order, areas.length - 1] };
}

function around(boxes: Box[]): Box {
  const [x, y] = [Math.min(...boxes.map((box) => box.x)), Math.min(...boxes.map((box) => box.y))];
  return {
    x,
    y,
    w: Math.max(...boxes.map((box) => box.x + box.w)) - x,
    h: Math.max(...boxes.map((box) => box.y + box.h)) - y,
  };
}

// ---- What is left out of the voice, and stays on the page

export type LeaveOut = {
  /** "(Smith et al., 2020)". Numbers such as [12] are never said. */
  sources: boolean;
  /** Small print at the bottom of a page. */
  footnotes: boolean;
  links: boolean;
};
export const leavesNothing: LeaveOut = { sources: false, footnotes: false, links: false };

const year = String.raw`(?:1[5-9]|20)\d\d[a-z]?`;
/** Names and a year in brackets, or a year by itself after a name. */
const sources = new RegExp(
  String.raw`\((?:(?:see|cf\.|e\.g\.,?)\s+)?(?:\p{Lu}[^()]{0,160}?,?\s${year}(?:,\s*pp?\.\s*[\d–-]+)?(?:;\s*)?)+\)`,
  'gu',
);
const link = /^[(<["“]*(?:https?:\/\/|www\.)\S+$/i;

/** Lines without a voice for what is left out. Every line stays, so no place moves. */
export function withLess<T extends Line | PageLine>(lines: T[], leave: LeaveOut, never: string[]): T[] {
  if (!leave.sources && !leave.footnotes && !leave.links && never.length === 0) return lines;
  const all = new Set(never);
  return lines.map((line) => {
    if (all.has(sameText(line.text)) || (leave.footnotes && line.isNote)) return silent(line);
    const cuts = leave.sources
      ? [...line.text.matchAll(sources)].map(({ index, 0: found }) => [index, index + found.length])
      : [];
    let isChanged = false;
    const words = line.words.map((word) => {
      const isCut = cuts.some(([from, to]) => word.from >= from && word.from < to);
      const isLink = leave.links && link.test(line.text.slice(word.from, word.to));
      if (!word.say || (!isCut && !isLink)) return word;
      isChanged = true;
      // A dot after it still ends the sentence.
      const end = /[.!?]$/.exec(line.text.slice(word.from, word.to))?.[0];
      return { ...word, say: '', ...(end && { end }) };
    });
    if (!isChanged) return line;
    words.forEach((word, at) => {
      if (!('end' in word)) return;
      const before = words.findLastIndex(({ say }, one) => one < at && say !== '');
      if (before >= 0 && !/[.!?]$/.test(words[before].say))
        words[before] = { ...words[before], say: words[before].say + (word.end as string) };
    });
    return { ...line, words };
  });
}

const silent = <T extends Line>(line: T): T => ({
  ...line,
  words: line.words.map((word) => ({ ...word, say: '' })),
  rest: 0,
  isSkipped: true,
});
