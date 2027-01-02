/**
 * Pages of a PDF or a photo: finds the columns, guesses their order, and turns the ones that were
 * picked into lines to read. Every word keeps its place on the page, so the light can move there.
 */

import { isLoud, quiet, sentenceCase } from './capitals';
import { languageOf, type Language } from './language';
import { join, sentencesOf, wordsOf, type Line } from './text';

export type Box = { x: number; y: number; w: number; h: number };
/** A row of words as it stands on the page. */
export type Row = Box & { words: (Box & { text: string })[] };
export type Page = { width: number; height: number; image: string; rows: Row[] };
/** A column or another block of rows. `rows` are numbers into the page's rows. */
export type Area = Box & { rows: number[] };
/** What was found on a page and in which order it is read. What isn't in `order` is skipped. */
export type Reading = { areas: Area[]; order: number[]; comic?: Comic; picked?: Picked };
/** The order was picked by hand, for this page or also for the pages after it. */
export type Picked = 'page' | 'after';
/** A comic is read in rows of panels. Manga goes from the right to the left. */
export type Comic = 'left' | 'right';
/** Where a word of a line stands. */
export type Spot = Box & { page: number };
export type PageLine = Line & { spots: Spot[] };

const right = (box: Box) => box.x + box.w;
const bottom = (box: Box) => box.y + box.h;
const shared = (a: Box, b: Box) => Math.min(right(a), right(b)) - Math.max(a.x, b.x);

function around(boxes: Box[]): Box {
  const x = Math.min(...boxes.map((box) => box.x));
  const y = Math.min(...boxes.map((box) => box.y));
  return { x, y, w: Math.max(...boxes.map(right)) - x, h: Math.max(...boxes.map(bottom)) - y };
}

const middle = (numbers: number[]) => [...numbers].sort((a, b) => a - b)[Math.floor(numbers.length / 2)] ?? 0;

/**
 * Cuts rows that run across a gap between columns. A PDF often gives the left and the right column of one
 * height as a single row.
 */
export function splitRows(rows: Row[]): Row[] {
  return rows.flatMap((row) => {
    const parts: Row['words'][] = [];
    for (const word of [...row.words].sort((a, b) => a.x - b.x)) {
      const last = parts.at(-1)?.at(-1);
      // No space between two words is wider than one and a half times their height.
      if (last && word.x - right(last) < row.h * 1.5) parts.at(-1)!.push(word);
      else parts.push([word]);
    }
    return parts.map((words) => ({ ...around(words), words }));
  });
}

/** Puts a row back together that came in parts. Apple's PDFKit now and then gives half a row and then the rest. */
export function mendRows(rows: Row[]): Row[] {
  const mended: Row[] = [];
  for (const row of [...rows].sort((a, b) => a.x - b.x)) {
    const at = mended.findIndex((one) => {
      const gap = row.x - right(one);
      const height = Math.max(one.h, row.h);
      const beside = Math.min(bottom(one), bottom(row)) - Math.max(one.y, row.y);
      // No further away than the next word. A gap between columns is wider.
      return beside > height * 0.7 && gap < height * 0.7 && gap > -height * 0.5;
    });
    if (at < 0) {
      mended.push(row);
      continue;
    }
    const { words, h, ...before } = mended[at];
    const [last, first] = [words.at(-1)!, row.words[0]];
    // The cut can also be inside a word.
    const isOneWord = first.x - right(last) < h * 0.08;
    const joined = isOneWord
      ? [
          ...words.slice(0, -1),
          { ...around([last, first]), text: last.text + first.text },
          ...row.words.slice(1),
        ]
      : [...words, ...row.words];
    mended[at] = { ...around([{ ...before, h }, row]), words: joined };
  }
  return mended.sort((a, b) => a.y - b.y || a.x - b.x);
}

/** Puts rows that stand under each other into blocks. */
export function areasOf(rows: Row[]): Area[] {
  const areas: number[][] = [];
  const order = rows
    .map((_, number) => number)
    .sort((a, b) => rows[a].y - rows[b].y || rows[a].x - rows[b].x);
  for (const number of order) {
    const row = rows[number];
    const home = areas
      .filter((area) => {
        const last = rows[area.at(-1)!];
        const gap = row.y - bottom(last);
        const size = Math.max(row.h, last.h);
        const all = around(area.map((one) => rows[one]));
        const isSameSize = Math.min(row.h, last.h) / size > 0.62;
        // Under it, about as large, and not much wider: a heading over two columns is a block of its own.
        return (
          gap < size * 1.3 &&
          gap > -size * 0.6 &&
          isSameSize &&
          shared(row, all) > Math.min(row.w, all.w) * 0.5 &&
          (row.w < all.w * 1.35 || area.length === 1)
        );
      })
      .sort(
        (a, b) =>
          shared(row, around(b.map((one) => rows[one]))) - shared(row, around(a.map((one) => rows[one]))),
      )[0];
    if (home) home.push(number);
    else areas.push([number]);
  }
  const found = joinParagraphs(
    areas.map((area) => ({ ...around(area.map((one) => rows[one])), rows: area })),
  );
  return found.filter((area) => !isMark(area, found, rows));
}

/** A star or a small number beside a word, for a note elsewhere. A PDF gives it as a row of its own. */
function isMark(area: Area, areas: Area[], rows: Row[]): boolean {
  if (area.rows.length > 1) return false;
  const text = textIn(rows[area.rows[0]]);
  if (!hasLetters(rows[area.rows[0]])) return true;
  if (!/^[\d,*†‡§\s]{1,5}$|^\p{Ll}$/u.test(text)) return false;
  return areas.some(
    (one) =>
      one !== area &&
      one.rows.length > 1 &&
      area.h < middle(one.rows.map((row) => rows[row].h)) * 0.9 &&
      area.x >= one.x &&
      right(area) <= right(one) + area.h &&
      area.y >= one.y - area.h &&
      bottom(area) <= bottom(one),
  );
}

/** Paragraphs of one column belong together, so they need one tap and not ten. */
function joinParagraphs(areas: Area[]): Area[] {
  const left = [...areas].sort((a, b) => a.y - b.y);
  for (let at = 0; at < left.length; at++) {
    for (let other = at + 1; other < left.length; other++) {
      const [above, below] = [left[at], left[other]];
      const isAligned =
        Math.abs(above.x - below.x) < 14 && Math.abs(right(above) - right(below)) < above.w * 0.35;
      const gap = below.y - bottom(above);
      const between = left.some(
        (one) =>
          one !== above && one !== below && shared(one, above) > 8 && one.y > above.y && one.y < below.y,
      );
      const rowHeight = above.h / above.rows.length;
      if (!isAligned || between || gap > rowHeight * 2.4 || above.rows.length + below.rows.length < 3)
        continue;
      left[at] = { ...around([above, below]), rows: [...above.rows, ...below.rows] };
      left.splice(other, 1);
      other = at;
    }
  }
  return left;
}

/** Small things at the very top and bottom, such as page numbers. */
const isEdge = (area: Area, page: Page) =>
  area.rows.length === 1 && (bottom(area) < page.height * 0.08 || area.y > page.height * 0.92);

/** A column is read before another when it is above it, or to its left with nothing across both in between. */
export function guessOrder(areas: Area[], page: Page): number[] {
  const wanted = areas.map((_, number) => number).filter((number) => !isEdge(areas[number], page));
  const isBefore = (one: number, two: number) => {
    const [a, b] = [areas[one], areas[two]];
    if (shared(a, b) > 8) return a.y < b.y;
    const isCut = wanted.some((number) => {
      const c = areas[number];
      return (
        number !== one && number !== two && shared(c, a) > 8 && shared(c, b) > 8 && c.y > b.y && c.y < a.y
      );
    });
    return a.x < b.x && !isCut;
  };
  const found: number[] = [];
  const left = [...wanted];
  while (left.length > 0) {
    const next = left.find((one) => !left.some((other) => other !== one && isBefore(other, one))) ?? left[0];
    found.push(next);
    left.splice(left.indexOf(next), 1);
  }
  return found;
}

/** The bubbles of a comic. Their rows are in the middle, and no size or edge says that two belong together. */
export function bubblesOf(rows: Row[]): Area[] {
  const bubbles: number[][] = [];
  rows.forEach((row, number) => {
    const isBeside = (other: Row) => {
      const gap = Math.max(row.y, other.y) - Math.min(bottom(row), bottom(other));
      const height = Math.min(row.h, other.h);
      if (shared(row, other) > Math.min(row.w, other.w) * 0.3) return gap < height * 0.9;
      // Two halves of one row.
      return gap < -height * 0.6 && shared(row, other) > -height * 0.8;
    };
    const homes = bubbles.filter((bubble) => bubble.some((one) => isBeside(rows[one])));
    for (const home of homes) bubbles.splice(bubbles.indexOf(home), 1);
    bubbles.push([...homes.flat(), number]);
  });
  return bubbles.map((bubble) => {
    const sorted = bubble.sort((a, b) =>
      // Rows of one height go from left to right.
      Math.abs(rows[a].y - rows[b].y) < Math.min(rows[a].h, rows[b].h) * 0.5
        ? rows[a].x - rows[b].x
        : rows[a].y - rows[b].y,
    );
    return { ...around(sorted.map((one) => rows[one])), rows: sorted };
  });
}

/**
 * The order in a comic: a whole row of panels, then the next one down. The widest gap that runs through all the
 * bubbles cuts them in two, and each half is cut again, because the space between panels is wider than between
 * two bubbles of one panel.
 */
export function comicOrder(areas: Area[], comic: Comic, all = areas.map((_, at) => at)): number[] {
  if (all.length < 2) return all;
  const cutOf = (from: (box: Box) => number, to: (box: Box) => number) => {
    const sorted = [...all].sort((a, b) => from(areas[a]) - from(areas[b]));
    let [end, best, at] = [to(areas[sorted[0]]), -Infinity, 0];
    for (let next = 1; next < sorted.length; next++) {
      const gap = from(areas[sorted[next]]) - end;
      if (gap > best) [best, at] = [gap, next];
      end = Math.max(end, to(areas[sorted[next]]));
    }
    return { gap: best, first: sorted.slice(0, at), rest: sorted.slice(at) };
  };
  const down = cutOf((box) => box.y, bottom);
  const across = cutOf((box) => box.x, right);
  if (down.gap <= 0 && across.gap <= 0) {
    // They are like steps. The upper one comes first, unless another stands clearly before it.
    const side = (box: Box) => (comic === 'left' ? box.x : -right(box));
    return [...all].sort((a, b) => areas[a].y - areas[b].y || side(areas[a]) - side(areas[b]));
  }
  const isDown = down.gap >= across.gap;
  const { first, rest } = isDown ? down : across;
  const halves = !isDown && comic === 'right' ? [rest, first] : [first, rest];
  return halves.flatMap((half) => comicOrder(areas, comic, half));
}

export function readingOf(page: Page, comic?: Comic): Reading {
  if (comic) {
    const areas = bubblesOf(page.rows);
    return { areas, order: comicOrder(areas, comic), comic };
  }
  const areas = areasOf(page.rows);
  return { areas, order: guessOrder(areas, page) };
}

/** True when nothing stands beside something else, so there is only one way to read it. */
export function isPlain({ areas, order }: Reading): boolean {
  const read = order.map((number) => areas[number]);
  return !read.some((a, at) =>
    read.some(
      (b, other) =>
        other > at && shared(a, b) <= 8 && Math.min(bottom(a), bottom(b)) - Math.max(a.y, b.y) > 0,
    ),
  );
}

/** `id` is the place of a word in the file: its row and its number there. Another order changes nothing about it. */
type PieceWord = { at: number; spot: Spot; id: string };
/** `usual` is the language of the page. */
type Piece = {
  text: string;
  words: PieceWord[];
  isHead: boolean;
  usual?: Language;
  isBubble?: true;
  isNote?: true;
};

/** In a table of contents a row of dots and a number ends each entry. */
const isEntry = /(?:[.·_…]\s?){5,}\s*[\divxlc]{0,6}$/i;
const isOver = (text: string) => /[.!?:"”’)]$/.test(text) || isEntry.test(text.slice(-200));

const textIn = (row: Row) => row.words.map(({ text }) => text).join(' ');
const hasLetters = (row: Row) => /[\p{L}\p{N}]/u.test(textIn(row));

/** The paragraphs of a page in the order that was picked. */
function piecesOf(page: Page, { areas, order, comic }: Reading, number: number): Piece[] {
  if (comic) return order.map((area) => bubblePiece(page, areas[area], number));
  const usual = middle(page.rows.map((row) => row.h));
  const pieces: Piece[] = [];
  let latest: Row | null = null;
  for (const area of order) {
    let last: Row | null = null;
    for (const at of areas[area].rows) {
      const row = page.rows[at];
      if (!hasLetters(row)) continue;
      const before = pieces.at(-1);
      const lastText = before?.text ?? '';
      const isHead = row.h > usual * 1.25;
      const isNote =
        row.h < usual * 0.9 &&
        row.y > page.height * 0.55 &&
        (pieces.at(-1)?.isNote || /^(?:\d{1,3}|[*†‡§])[.)]?(?:\s|\p{L}|$)/u.test(textIn(row)));
      const width = areas[area].w;
      // A new paragraph starts after a gap, after a short row, with an indent, or in another size.
      const starts: boolean =
        !last ||
        row.y - bottom(last) > last.h * 0.75 ||
        row.x - areas[area].x > row.h * 0.8 ||
        Math.min(row.h, last.h) / Math.max(row.h, last.h) < 0.75 ||
        (isOver(lastText) && last.w < width * 0.85) ||
        isEntry.test(lastText.slice(-200));
      // A title of two rows stands in the middle, so its rows don't start at one edge.
      const isTitle: boolean =
        !!last &&
        isHead &&
        !!before?.isHead &&
        row.y - bottom(last) <= last.h * 0.75 &&
        Math.min(row.h, last.h) / Math.max(row.h, last.h) > 0.9 &&
        !isOver(lastText);
      // A short row right above is a small heading.
      const isUnderShort: boolean =
        !!latest && latest.w < width * 0.6 && shared(latest, row) > latest.w * 0.5 && row.y > latest.y;
      // A sentence that isn't over goes on in the next column.
      const goesOver =
        !last &&
        !isUnderShort &&
        !!before &&
        !before.isHead &&
        !before.isNote &&
        !isHead &&
        !isNote &&
        !isOver(lastText);
      if (before && (!starts || goesOver || isTitle)) add(before, row, at, number);
      else pieces.push(add({ text: '', words: [], isHead, ...(isNote && { isNote }) }, row, at, number));
      last = row;
      latest = row;
    }
  }
  return pieces;
}

/** A bubble is said by itself. What it says is in usual letters, and each word still knows its place. */
function bubblePiece(page: Page, { rows }: Area, number: number): Piece {
  const all = rows.map((at) => page.rows[at].words.map(({ text }) => text).join(' ')).join(' ');
  const piece: Piece = { text: '', words: [], isHead: false, isBubble: true };
  for (const at of rows) add(piece, page.rows[at], at, number, isLoud(all) ? quiet : undefined);
  if (isLoud(all)) piece.text = sentenceCase(piece.text);
  return piece;
}

/** A bubble as one text for the translator, and where each of its words stands. */
export const bubbleOn = (page: Page, area: Area): { text: string; words: { at: number; spot: Spot }[] } =>
  bubblePiece(page, area, 0);

/** True when most of the words are in capitals, as in the bubbles of a comic. */
export const looksLikeComic = (page: Page): boolean =>
  isLoud(page.rows.map(({ words }) => words.map(({ text }) => text).join(' ')).join(' '));

/** The same place after pages were moved. `order` has the old number of each page. */
export const movedId = (id: string, order: number[]): string =>
  id.replace(/^p(\d+)/, (_, number: string) => `p${order.indexOf(Number(number) - 1) + 1}`);

function add(piece: Piece, row: Row, number: number, page: number, change = (text: string) => text): Piece {
  const text = change(row.words.map((word) => word.text).join(' '));
  piece.text = piece.text ? join(piece.text, text) : text;
  let at = piece.text.length - text.length;
  row.words.forEach((word, place) => {
    const spot = { page, x: word.x, y: word.y, w: word.w, h: word.h };
    piece.words.push({ at, spot, id: `p${page + 1}:${number}.${place}` });
    at += word.text.length + 1;
  });
  return piece;
}

const isOpenEnd = ({ text, isHead, isBubble, isNote }: Piece) =>
  !isHead && !isBubble && !isNote && !isOver(text);

/** A list or a table without a full stop would go on for the whole book, and be made again with every page. */
const longestPiece = 6000;

/**
 * The lines of pages that come in one after the other. A paragraph that goes on overleaf is read as one, so a
 * new page can still change the last line, and nothing before that.
 */
export class PageLiner {
  private readonly pieces: Piece[] = [];
  private readonly made: PageLine[][] = [];
  private count = 0;

  /** The next page. Without a reading it is left out, and still counts. */
  add(page: Page, reading: Reading | undefined) {
    const number = this.count++;
    if (!reading) return;
    const found = piecesOf(page, reading, number);
    const usual = languageOf(found.map(({ text }) => text).join(' '));
    for (const piece of found) piece.usual = usual;
    const [first] = found;
    const before = this.pieces.at(-1);
    const goesOn = !!first && !first.isHead && !first.isBubble;
    if (goesOn && before && isOpenEnd(before) && before.text.length < longestPiece) {
      const text = join(before.text, first.text);
      const shift = text.length - first.text.length;
      before.words.push(...first.words.map((word) => ({ ...word, at: word.at + shift })));
      before.text = text;
      this.made[this.made.length - 1] = linesOfPiece(before);
      found.shift();
    }
    for (const piece of found) {
      this.pieces.push(piece);
      this.made.push(linesOfPiece(piece));
    }
  }

  get lines(): PageLine[] {
    return this.made.flat();
  }
}

/** All lines of some pages. `readings` says how to read each. */
export function pageLines(pages: Page[], readings: (Reading | undefined)[]): PageLine[] {
  const liner = new PageLiner();
  pages.forEach((page, number) => liner.add(page, readings[number]));
  return liner.lines;
}

/** Stands in for a page that couldn't be opened, so the pages after it keep their numbers. */
export const missingPage: Page = { width: 612, height: 792, image: '', rows: [] };

function linesOfPiece({ text, words, isHead, isNote, usual }: Piece): PageLine[] {
  const sentences = sentencesOf(text);
  // Where a place in the text stands on the page. A word that was cut stands in two rows, and gets the first.
  const sourceOf = (place: number) => {
    let [low, high] = [0, words.length];
    while (low < high) {
      const half = (low + high) >> 1;
      if (words[half].at < place) low = half + 1;
      else high = half;
    }
    return words[low]?.at === place ? words[low] : words[Math.max(0, low - 1)];
  };
  let start = 0;
  return sentences.map((sentence, at) => {
    start = text.indexOf(sentence, start);
    const from = start;
    start += sentence.length;
    const language = languageOf(sentence, usual);
    const shown = wordsOf(sentence, language);
    const first = sourceOf(from);
    // Two sentences can start in one word, where a language has no spaces.
    const into = from > first.at ? `+${from - first.at}` : '';
    return {
      id: first.id + into,
      para: words[0].id,
      text: sentence,
      words: shown,
      language,
      isHead,
      ...(isNote && { isNote }),
      rest: at < sentences.length - 1 ? 0 : isHead ? 0.45 : 0.3,
      spots: shown.map((word) => sourceOf(from + word.from).spot),
    };
  });
}

/** Boxes for the light under a line: one for each row and page it runs over. */
export function lightOf(spots: Spot[]): Spot[] {
  const found: Spot[] = [];
  for (const spot of spots) {
    const last = found.at(-1);
    const isSameRow =
      last && last.page === spot.page && Math.abs(last.y - spot.y) < spot.h * 0.6 && spot.x >= last.x;
    if (isSameRow) Object.assign(last, around([last, spot]));
    else found.push({ ...spot });
  }
  return found;
}

/** The line and word that were touched, or null beside the text. */
export function touched(
  lines: PageLine[],
  page: number,
  x: number,
  y: number,
): { line: number; word: number } | null {
  for (const [line, { spots }] of lines.entries()) {
    const word = spots.findIndex(
      (spot) =>
        spot.page === page &&
        x >= spot.x - 4 &&
        x <= right(spot) + 4 &&
        y >= spot.y - 3 &&
        y <= bottom(spot) + 3,
    );
    if (word >= 0) return { line, word };
  }
  return null;
}
