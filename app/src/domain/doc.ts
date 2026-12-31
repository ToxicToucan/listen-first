/** What can be read: a text in sections, or pages with pictures of them. */

import { linesOf, type Line, type Paragraph } from './text';

/** One paste, one web page or one chapter. */
export type Section = { id: string; title: string; paragraphs: Paragraph[] };

export type Doc = {
  id: string;
  kind: 'text' | 'pages';
  title: string;
  /** When it was opened last. */
  at: number;
  /** The line and the word where the voice stopped. */
  place: Place | null;
  /** From 0 to 1, for the list. */
  done: number;
  minutes: number;
  /** Pages in the file. 0 for a text. */
  total: number;
  /** The PDF, by its name in the folder of the pages, so reading it in can go on later. */
  source: string | null;
};
export type Place = { line: string; word: number };

/** What a paste does. A new one is the usual, and what was open waits in Recent. */
export type PasteMode = 'new' | 'add';

export const sectionLines = (section: Section): Line[] => linesOf(section.paragraphs, section.id);

/** An address by itself is a page to fetch, not a text to read. */
export function addressIn(pasted: string): string | null {
  const text = pasted.trim();
  if (/\s/.test(text) || !/^https?:\/\/[^\s/.]+\.[^\s]+$/i.test(text)) return null;
  return text;
}

/** Keeps a place that fell out of the text, such as after a new reading order, from being lost. */
export function indexOfPlace(lines: Line[], place: Place | null): number {
  if (!place) return 0;
  return Math.max(
    0,
    lines.findIndex(({ id }) => id === place.line),
  );
}
