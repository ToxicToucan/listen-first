import { rowAt, rowsWith, unitsOf } from '@/domain/under';
import { translationOf } from '@/domain/translation';

const french = 'Il n’a pas vu la mer, ni d’amour.';
const english = 'He has not seen the sea, nor love.';
const at = (piece: string, first: number, last = first) => {
  const from = english.indexOf(piece);
  return { from, to: from + piece.length, first, last };
};
const found = translationOf(
  french,
  'fr',
  {
    text: english,
    marks: [
      at('He', 0),
      at('has', 2),
      at('not', 3),
      at('seen', 4),
      at('sea', 6),
      at('nor', 7),
      at('love', 9),
    ],
  },
  new Map(),
);
const shown = (side: 'fr' | 'en') => {
  const text = side === 'fr' ? french : english;
  return unitsOf(found, side).map(({ from, to, under }) => [text.slice(from, to), under]);
};

test('each part of a text has what it is in the other language under it, once', () => {
  expect(shown('fr')).toEqual([
    ['Il', 'He'],
    // "Ne" and "pas" are "not" together.
    ['n’', ''],
    ['a', 'has'],
    ['pas', 'not'],
    ['vu', 'seen'],
    ['la', 'the'],
    ['mer,', 'sea'],
    ['ni', 'nor'],
    ['d’amour.', 'love'],
  ]);
  expect(shown('en').slice(0, 4)).toEqual([
    ['He', 'Il'],
    ['has', 'a'],
    ['not', 'n’ … pas'],
    ['seen', 'vu'],
  ]);
});

test('the parts go in rows that fit, and nothing of the text is lost', () => {
  for (const side of ['fr', 'en'] as const)
    for (const width of [60, 150, 400]) {
      const text = side === 'fr' ? french : english;
      const rows = rowsWith(unitsOf(found, side), text, width, 20);
      const said = rows.flat().map(({ from, to }) => text.slice(from, to));
      expect(said.join('').replace(/\s/g, '')).toBe(text.replace(/\s/g, ''));
      for (const row of rows) {
        const last = row.reduce((used, { left, from, to }) => used + left + (to - from) * 12, 0);
        expect(last).toBeLessThanOrEqual(width + 0.1);
      }
    }
  const rows = rowsWith(unitsOf(found, 'fr'), french, 150, 20);
  expect(rowAt(rows, 0)).toBe(0);
  expect(rowAt(rows, french.indexOf('amour'))).toBe(rows.length - 1);
});
