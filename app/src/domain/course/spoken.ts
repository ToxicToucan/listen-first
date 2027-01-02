/** A lesson as it is heard: English in the English voice and every French word in the French one, in the order of the page. */

import type { Language } from '../language';
import { linesIn, startOf, type Line } from '../text';
import { joined, type Lesson, type Note } from './build';

/** Where on the page something is. `row` is the line of a list of words. */
export type Side = 'text' | 'french' | 'literal' | 'english';
export type Spoken = {
  line: Line;
  part: number;
  row: number;
  /** Nothing is lit for what is only said, such as the name of a note. */
  side: Side | null;
  /** The letter where the line starts in what is shown. */
  start: number;
};
/** `isSigns` is for /signs/, which are seen and not said. */
export type Segment = { text: string; language: Language; start: number; isSigns: boolean };

/** A text without its stars, cut where the language changes and around signs. */
export function segmentsOf(text: string): Segment[] {
  let start = 0;
  return text
    .split('*')
    .flatMap((part, at) =>
      part.split(/(\/[^/\s]+\/)/).map((one, number): Segment => {
        const segment: Segment = {
          text: one,
          language: at % 2 ? 'fr' : 'en',
          start,
          isSigns: number % 2 > 0,
        };
        start += one.length;
        return segment;
      }),
    )
    .filter((one) => one.text !== '');
}

export const noteNames: Record<Exclude<Note, 'text'>, string> = {
  why: 'Why',
  watch: 'Watch out',
  remember: 'To remember it',
};
/** Seconds of quiet: inside a sentence, between a word and its meaning, and after a thing is done. */
const rests = { inside: 0.04, between: 0.45, after: 0.8 };

export function spokenOf({ parts }: Lesson): Spoken[] {
  const all: Spoken[] = [];
  parts.forEach((part, at) => {
    const add = (
      text: string,
      language: Language,
      rest: number,
      place: Partial<Pick<Spoken, 'row' | 'side' | 'start'>> = {},
    ) => {
      // A dot that is left after a French word has nothing to say.
      if (!/[\p{L}\p{N}]/u.test(text)) return;
      const { row = 0, side = null, start = 0 } = place;
      const lines = linesIn(text, language, `course ${all.length}`);
      lines.forEach((line, number) => {
        const from = start + startOf(line);
        const isLast = number === lines.length - 1;
        all.push({
          line: { ...line, rest: isLast ? rest : rests.between / 2 },
          part: at,
          row,
          side,
          start: from,
        });
      });
    };
    if (part.kind === 'said') {
      const french = joined(part.pieces.map(({ fr }) => fr));
      add(french, 'fr', rests.between, { side: 'french' });
      if (part.isApart) {
        add('Word for word:', 'en', rests.inside);
        add(joined(part.pieces.map(({ en }) => en)), 'en', rests.between, { side: 'literal' });
      }
      add(part.english, 'en', rests.between, { side: 'english' });
      add(french, 'fr', rests.after, { side: 'french' });
    } else if (part.kind === 'story') {
      part.lines.forEach((french, row) => add(french, 'fr', rests.between, { row, side: 'french' }));
    } else if (part.kind === 'words') {
      part.rows.forEach(({ fr, en }, row) => {
        add(fr, 'fr', rests.between, { row, side: 'french' });
        add(en, 'en', rests.after, { row, side: 'english' });
      });
    } else {
      if (part.kind !== 'text') add(`${noteNames[part.kind]}.`, 'en', rests.between);
      const segments = segmentsOf(part.text).filter(({ isSigns }) => !isSigns);
      segments.forEach(({ text, language, start }, number) =>
        add(text, language, number === segments.length - 1 ? rests.after : rests.inside, {
          side: 'text',
          start,
        }),
      );
    }
  });
  return all;
}

/** The first thing that is said at a place, or -1. */
export const spokenAt = (all: Spoken[], part: number, side: Side, row = 0, start?: number): number =>
  all.findIndex(
    (one) =>
      one.part === part &&
      one.side === side &&
      one.row === row &&
      (start === undefined || one.start === start),
  );
