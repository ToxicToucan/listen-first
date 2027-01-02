/** What can be read: a text in sections, or pages with pictures of them. */

import { withHeard, type Recording } from './heard';
import { linesOf, type Line, type Paragraph } from './text';

/** One paste, one web page or one chapter. */
export type Section = {
  id: string;
  title: string;
  paragraphs: Paragraph[];
  /** Someone says it in a recording. */
  recording?: Recording;
};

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
  /** The PDF or the recording, by its name in the folder of the pages. Reading in a PDF can go on later. */
  source: string | null;
};
/**
 * A place in a text. The line is named by where it stands in the file, the letter says where in it, and a few
 * words find it again when neither helps. `letter` and `near` are missing in places from the first builds.
 */
export type Place = { line: string; word: number; letter: number | null; near: string | null };

/** What something new does while another thing is read: it starts at once, or lets that end first. */
export type PasteMode = 'new' | 'next';
export const pasteModes: PasteMode[] = ['new', 'next'];

/** A line that was marked while listening, with a note when there is one. */
export type Mark = { id: string; doc: string; at: number; place: Place; text: string; note: string };

const matched = new WeakMap<Recording, { paragraphs: Paragraph[]; lines: Line[] }>();
export function sectionLines({ id, paragraphs, recording }: Section): Line[] {
  const lines = linesOf(paragraphs, id);
  if (!recording) return lines;
  // To find the words of an hour takes a moment, and the lines are asked for often.
  const known = matched.get(recording);
  if (known?.paragraphs === paragraphs) return known.lines;
  const found = withHeard(lines, recording);
  matched.set(recording, { paragraphs, lines: found });
  return found;
}

/** An address by itself is a page to fetch, not a text to read. */
export function addressIn(pasted: string): string | null {
  const text = pasted.trim();
  if (/\s/.test(text) || !/^https?:\/\/[^\s/.]+\.[^\s]+$/i.test(text)) return null;
  return text;
}

const nearLetters = 40;

export const placeAt = (line: Line, word: number): Place => {
  const letter = line.words[word]?.from ?? 0;
  return { line: line.id, word, letter, near: line.text.slice(letter, letter + nearLetters) };
};

/** Finds a place again. `done` is how far it was, from 0 to 1, and only helps when nothing else does. */
export function findPlace(lines: Line[], place: Place | null, done: number): { line: number; word: number } {
  const start = { line: 0, word: 0 };
  if (!place || lines.length === 0) return start;
  const wordAt = (line: number, letter: number) =>
    Math.max(
      0,
      lines[line].words.findLastIndex(({ from }) => from <= letter),
    );
  const same = lines.findIndex(({ id }) => id === place.line);
  if (same >= 0) return { line: same, word: place.letter === null ? place.word : wordAt(same, place.letter) };
  const about = done >= 1 ? 0 : Math.min(lines.length - 1, Math.round(done * lines.length));
  if (place.near) {
    const near = place.near;
    const found = lines
      .map(({ text }, line) => ({ line, at: text.indexOf(near) }))
      .filter(({ at }) => at >= 0)
      .sort((a, b) => Math.abs(a.line - about) - Math.abs(b.line - about))[0];
    if (found) return { line: found.line, word: wordAt(found.line, found.at) };
  }
  return { line: about, word: 0 };
}
