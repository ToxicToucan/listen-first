/** Finds words in every text that is kept, and not only in the one that is open. */

import type { Doc, Section } from './doc';
import { sectionLines } from './doc';
import { findIn, plainOf, type Hit } from './find';
import { PageLiner, type Page, type Reading } from './pages';
import type { Line } from './text';

export type Content = { sections: Section[]; pages: { page: Page; reading: Reading }[] };
export type Found = {
  doc: Doc;
  /** The first few places, each with the line it is in. */
  hits: (Hit & { id: string })[];
  /** There are more than are shown. */
  isMore: boolean;
  /** The words are in its name. */
  isNamed: boolean;
};
/** So many places of one text show. The rest is a tap away, in Find. */
export const mostOfOne = 3;

/** Cutting a text into lines takes long, so a text that can't have the words is passed over first. */
function mayHave({ sections, pages }: Content, longest: string): boolean {
  const has = (text: string) => plainOf(text).includes(longest);
  return (
    sections.some(({ paragraphs }) => paragraphs.some(({ text }) => has(text))) ||
    // A word can be cut at the end of a row, and then only its parts are there.
    pages.some(({ page: { rows } }) => {
      const text = rows.map(({ words }) => words.map((word) => word.text).join(' ')).join(' ');
      return has(text) || has(text.replace(/[-\u00ad] /g, ''));
    })
  );
}

function linesIn({ sections, pages }: Content): Line[] {
  if (sections.length > 0) return sections.flatMap(sectionLines);
  const liner = new PageLiner();
  pages.forEach(({ page, reading }) => liner.add(page, reading));
  return liner.lines;
}

export function searchIn(doc: Doc, content: Content, asked: string): Found | null {
  const wanted = plainOf(asked.trim());
  if (wanted.length < 2) return null;
  const isNamed = plainOf(doc.title).includes(wanted);
  const longest = wanted.split(/\s+/).reduce((a, b) => (b.length > a.length ? b : a), '');
  const lines = mayHave(content, longest) ? linesIn(content) : [];
  const all = findIn(lines, asked, mostOfOne + 1);
  if (!isNamed && all.length === 0) return null;
  return {
    doc,
    hits: all.slice(0, mostOfOne).map((hit) => ({ ...hit, id: lines[hit.line].id })),
    isMore: all.length > mostOfOne,
    isNamed,
  };
}
