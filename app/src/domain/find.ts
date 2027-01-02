/** Finds words in what is open, and lists its parts to jump to. */

import type { Section } from './doc';
import type { PageLine } from './pages';
import type { Line } from './text';

/** Letters without their accents and size, one for each letter of the text, so places stay the same. */
export const plainOf = (text: string): string =>
  [...text]
    .map((letter) => {
      const plain = letter.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
      return plain.length === letter.length ? plain : letter;
    })
    .join('')
    .replace(/[’‘]/g, "'");

export type Hit = { line: number; word: number; before: string; found: string; after: string };
const most = 100;
const around = 46;

export function findIn(lines: Line[], asked: string, atMost = most): Hit[] {
  const wanted = plainOf(asked.trim());
  if (wanted.length < 2) return [];
  const hits: Hit[] = [];
  for (const [line, { text, words }] of lines.entries()) {
    const plain = plainOf(text);
    for (let at = plain.indexOf(wanted); at >= 0; at = plain.indexOf(wanted, at + wanted.length)) {
      const start = Math.max(0, at - around);
      const end = at + wanted.length;
      hits.push({
        line,
        word: Math.max(
          0,
          words.findLastIndex(({ from }) => from <= at),
        ),
        before: `${start > 0 ? '…' : ''}${text.slice(start, at)}`,
        found: text.slice(at, end),
        after: `${text.slice(end, end + around)}${end + around < text.length ? '…' : ''}`,
      });
      if (hits.length === atMost) return hits;
    }
  }
  return hits;
}

/** A place to jump to. `page` is there when it is on one. */
export type Part = { line: number; name: string; page: number | null };

/** Sections and headings. Pages without any are listed by how they begin. */
export function partsOf(lines: Line[] | PageLine[], sections: Section[]): Part[] {
  const pageOf = (line: Line | PageLine) => ('spots' in line ? (line.spots[0]?.page ?? null) : null);
  const parts: Part[] = [];
  let section = '';
  lines.forEach((line, number) => {
    const id = line.para.split('.')[0];
    const own = sections.length > 1 && id !== section && sections.find((one) => one.id === id);
    section = id;
    if (own) parts.push({ line: number, name: own.title, page: null });
    // The heading a section starts with is its title already.
    else if (line.isHead && !line.isSkipped && lines[number - 1]?.para !== line.para)
      parts.push({ line: number, name: line.text, page: pageOf(line) });
  });
  if (parts.length > 1 || !lines.some((line) => pageOf(line))) return parts;
  let page = -1;
  return lines.flatMap((line, number) => {
    const at = pageOf(line);
    if (at === null || at <= page) return [];
    page = at;
    return [{ line: number, name: line.text.slice(0, 60), page: at }];
  });
}
