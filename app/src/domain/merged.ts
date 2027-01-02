/** One card of two: what the player's deck says about a word, with what the dictionary adds to it. */

import type { Entry } from './dictionary';

export type Merged = {
  /** The deck's meanings, each with the words that only the dictionary has. */
  lines: { text: string; added: string }[];
  /** What a word is, from the dictionary's entry that says the same. */
  same: Entry | null;
  /** The dictionary's other meanings. */
  rest: Entry[];
};

/** How a deck says what a word is, as in "(n.f.)". */
const kindMark = /^\((?:n\. ?(?:m|f|mf)|v|adj|adv|prep|conj|pron|intj)\.\)\s*/;
const inBrackets = /\(([^)]*)\)/g;
const bare = (text: string) =>
  text
    .toLowerCase()
    .replace(/^(?:to|a|an|the) /, '')
    .replace(/[.!?]+$/, '')
    .trim();
const piecesOf = (text: string) =>
  text
    // "(duty)" alone is a meaning, and "(n.f.)" before one isn't.
    .replace(/^\(([^).]*)\)$/, '$1')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(inBrackets, ' ')
    .split(/[,;/]/)
    .map((one) => one.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
const notesOf = (text: string) => [...text.matchAll(inBrackets)].map(([, note]) => note.trim());

/** What another deck says beyond what stands above it. */
export function addedBy(meaning: string, above: string): string[] {
  // "Towards" is "toward".
  const same = (piece: string) => bare(piece).replace(/s$/, '');
  const all = new Set(linesIn(above).flatMap(piecesOf).map(same));
  return linesIn(meaning).flatMap((line) => {
    const pieces = piecesOf(line);
    const added = pieces.filter((piece) => !all.has(same(piece)));
    return added.length === 0 ? [] : added.length === pieces.length ? [line] : [added.join(', ')];
  });
}

const linesIn = (meaning: string) =>
  meaning
    .split(/\n|;(?![^(]*\))/)
    .map((one) => one.replace(/^\s*\d+[.)]\s*/, '').trim())
    .filter(Boolean);

/** A meaning that says the same is left out, and one that says more gives that to the line of the deck. */
export function merged(meaning: string, entries: Entry[]): Merged {
  const lines = linesIn(meaning).map((text) => ({
    text,
    pieces: new Set(piecesOf(text).map(bare)),
    words: [] as string[],
    notes: [] as string[],
  }));
  const said = lines.map(({ text }) => text.toLowerCase()).join('\n');
  const isSaid = (text: string) => said.includes(text.toLowerCase());
  let same: Entry | null = null;
  const rest = entries
    .map((entry) => ({
      ...entry,
      meanings: entry.meanings.filter((one) => {
        const pieces = piecesOf(one);
        // "To sign" belongs to "to sign" before it belongs to "sign".
        const line =
          lines.find(({ text }) => pieces.some((piece) => piecesOf(text).includes(piece))) ??
          lines.find((other) => pieces.some((piece) => other.pieces.has(bare(piece))));
        if (!line) return true;
        same ??= entry;
        const isNew = (piece: string) => !lines.some((other) => other.pieces.has(bare(piece)));
        line.words.push(...pieces.filter((piece) => isNew(piece) && !line.words.includes(piece)));
        line.notes.push(...notesOf(one).filter((note) => !isSaid(note) && !line.notes.includes(note)));
        return false;
      }),
    }))
    .filter(({ meanings }) => meanings.length > 0);
  // "(n.f.) war" under "noun, feminine" says it twice. Different ones, as "to be" and "being", stay.
  const marks = new Set(lines.map(({ text }) => kindMark.exec(text)?.[0].trim()));
  const isTwice = same !== null && marks.size === 1;
  return {
    lines: lines.map(({ text, words, notes }) => ({
      text: isTwice ? text.replace(kindMark, '') : text,
      added: words.map((word) => `, ${word}`).join('') + (notes.length > 0 ? ` (${notes.join('; ')})` : ''),
    })),
    same,
    rest,
  };
}
