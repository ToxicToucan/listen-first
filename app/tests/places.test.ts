import { findPlace, placeAt } from '@/domain/doc';
import { missingPage, PageLiner, pageLines, readingOf, type Page, type Row } from '@/domain/pages';
import { linesOf, paragraphsOf } from '@/domain/text';

const row = (text: string, x: number, y: number): Row => {
  let left = x;
  const words = text.split(' ').map((word) => {
    const box = { x: left, y, w: word.length * 6, h: 12, text: word };
    left += box.w + 5;
    return box;
  });
  return { x, y, w: left - 5 - x, h: 12, words };
};
const page = (...rows: Row[]): Page => ({ width: 600, height: 800, image: '', rows });

test('a place holds when the columns are read in another order', () => {
  const two = page(
    row('Left one goes here and on.', 40, 100),
    row('Left two is under the first.', 40, 116),
    row('Right one stands beside it all.', 320, 100),
    row('Right two is the very last.', 320, 116),
  );
  const reading = readingOf(two);
  const lines = pageLines([two], [reading]);
  const at = lines.findIndex(({ text }) => text.startsWith('Right one'));
  const place = placeAt(lines[at], 3);
  const turned = pageLines([two], [{ ...reading, order: [...reading.order].reverse() }]);
  const found = findPlace(turned, place, 0.5);
  expect(found.line).not.toBe(at);
  expect(turned[found.line].text).toBe(lines[at].text);
  expect(found.word).toBe(3);
});

test('a place is found again by its words, and an old one by how far it was', () => {
  const lines = linesOf(paragraphsOf('One is here. Two is there.\n\nThree is gone. Four is left.'), 's1');
  expect(new Set(lines.map(({ id }) => id)).size).toBe(4);
  const place = placeAt(lines[2], 1);
  expect(findPlace(lines, place, 0)).toEqual({ line: 2, word: 1 });
  expect(findPlace(lines, { ...place, line: 'lost' }, 0)).toEqual({ line: 2, word: 0 + 1 });
  expect(findPlace(lines, { line: 's1.1.1', word: 2, letter: null, near: null }, 3 / 4)).toEqual({
    line: 3,
    word: 0,
  });
  expect(findPlace([], place, 0.5)).toEqual({ line: 0, word: 0 });
});

test('pages that come one by one make the same lines as all at once', () => {
  const pages = [
    page(row('The dog ran', 40, 700)),
    page(row('home before the rain. It was wet.', 40, 80), row('And then it slept', 40, 96)),
    missingPage,
    page(row('until the morning.', 40, 80)),
  ];
  const readings = pages.map((one) => ({
    ...readingOf(one),
    order: readingOf(one).areas.map((_, at) => at),
  }));
  const liner = new PageLiner();
  liner.add(pages[0], readings[0]);
  const [first] = liner.lines;
  pages.slice(1).forEach((one, at) => liner.add(one, readings[at + 1]));
  expect(liner.lines).toEqual(pageLines(pages, readings));
  expect(liner.lines.map(({ text }) => text)).toEqual([
    'The dog ran home before the rain.',
    'It was wet.',
    'And then it slept until the morning.',
  ]);
  // The line that grew keeps its name, and the light knows the right page.
  expect(liner.lines[0].id).toBe(first.id);
  expect(liner.lines[2].spots.at(-1)!.page).toBe(3);
});
