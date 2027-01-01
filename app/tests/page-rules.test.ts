import {
  Headers,
  leavesNothing,
  pickedFor,
  readingLike,
  sameText,
  withBox,
  withLess,
  withoutHeaders,
} from '@/domain/page-rules';
import { pageLines, readingOf, type Page, type Row } from '@/domain/pages';
import { linesOf, speechOf } from '@/domain/text';

const row = (x: number, y: number, text: string, h = 10): Row => {
  let at = x;
  const words = text.split(' ').map((word) => {
    const box = { text: word, x: at, y, w: word.length * h * 0.5, h };
    at += (word.length + 1) * h * 0.5;
    return box;
  });
  return { x, y, w: at - x - h * 0.5, h, words };
};
const column = (x: number, y: number, name: string, count = 6) =>
  Array.from({ length: count }, (_, at) => row(x, y + at * 13, `${name} ${at} goes on with words here`));
const page = (rows: Row[]): Page => ({ width: 600, height: 800, image: '', rows });
const said = (one: Page, reading: ReturnType<typeof readingOf>) =>
  pageLines([one], [reading])
    .map(({ text }) => text)
    .join(' ');

test('a header that comes back is left out, and stays a block of its own', () => {
  const pages = ['one', 'two', 'three'].map((one, at) =>
    page([row(60, 80, `The Lamp ${at + 1}`), ...column(60, 96, `text${one}`)]),
  );
  const headers = new Headers();
  pages.forEach((one) => headers.add(one));
  const found = headers.on(pages[1]);
  expect([...found]).toEqual([0]);
  const reading = withoutHeaders(pages[1], readingOf(pages[1]), found);
  expect(said(pages[1], reading)).not.toMatch(/Lamp/);
  expect(said(pages[1], reading)).toMatch(/^texttwo 0 goes/);
  expect(reading.areas.some(({ rows }) => rows.length === 1 && rows[0] === 0)).toBe(true);
  // Rows of numbers are no header, and page numbers are.
  const numbers = [1, 2].map((one) =>
    page([row(60, 60, `Left ${one} of 7 lamps`), row(280, 750, `Page ${one} of 9`)]),
  );
  const more = new Headers();
  numbers.forEach((one) => more.add(one));
  expect([...more.on(numbers[0])]).toEqual([1]);
  // The same words in the middle of a page are text.
  expect(new Headers().on(pages[1]).size).toBe(0);
  expect(sameText('Page 3 of 40')).toBe(sameText('page 12 of 40'));
});

test('an order that was picked holds for the pages after it', () => {
  const one = page([...column(40, 100, 'left'), ...column(330, 100, 'right')]);
  const guessed = readingOf(one);
  const picked = {
    page: one,
    reading: { ...guessed, order: [...guessed.order].reverse(), picked: 'after' as const },
  };
  const two = page([...column(40, 200, 'links', 20), ...column(330, 140, 'rechts', 9)]);
  expect(said(two, readingOf(two))).toMatch(/^links/);
  expect(said(two, readingLike(two, picked))).toMatch(/^rechts/);
  // A column that wasn't picked isn't read there either.
  const only = { page: one, reading: { ...guessed, order: [guessed.order[1]] } };
  expect(said(two, readingLike(two, only))).not.toMatch(/links/);
  // Something across both keeps its place at the top.
  const three = page([row(40, 60, 'A title that goes over both of the columns here', 22), ...two.rows]);
  expect(said(three, readingLike(three, picked))).toMatch(/^A title.*rechts.*links/);
  expect(pickedFor([picked, { page: two, reading: readingOf(two) }], 2)).toBe(picked);
});

test('a box that is drawn becomes a column of its own', () => {
  const one = page(column(40, 100, 'left', 10));
  const reading = readingOf(one);
  const boxed = withBox(one, { ...reading, order: [] }, { x: 30, y: 124, w: 400, h: 30 });
  expect(said(one, boxed)).toBe('left 2 goes on with words here left 3 goes on with words here');
  expect(boxed.areas).toHaveLength(2);
  expect(withBox(one, reading, { x: 500, y: 700, w: 20, h: 20 })).toBe(reading);
});

test('what is left out says nothing, and every line stays', () => {
  const lines = linesOf(
    [
      {
        text: 'It rains more now (Smith et al., 2020). See https://example.com/a for all of it (in 2020).',
        isHead: false,
      },
      { text: 'Read on in the app!', isHead: false },
    ],
    'a',
  );
  const spoken = (leave: Partial<typeof leavesNothing>, never: string[] = []) =>
    withLess(lines, { ...leavesNothing, ...leave }, never).map(({ words }) => speechOf(words).text);
  expect(spoken({ sources: true })[0]).toBe('It rains more now.');
  expect(spoken({ links: true })[1]).toBe('See for all of it (in 2020).');
  expect(spoken({}, [sameText('read on in the APP')])).toEqual([...spoken({}).slice(0, 2), '']);
  expect(withLess(lines, leavesNothing, [])).toBe(lines);
});

test('small print at the bottom is known as that', () => {
  const one = page([
    ...column(60, 300, 'text', 12),
    row(60, 700, '1 A note about the lamp.', 7),
    row(60, 709, 'It goes on.', 7),
  ]);
  const lines = pageLines([one], [readingOf(one)]);
  expect(lines.filter(({ isNote }) => isNote).map(({ text }) => text)).toEqual([
    '1 A note about the lamp.',
    'It goes on.',
  ]);
  expect(
    withLess(lines, { ...leavesNothing, footnotes: true }, []).filter(({ isSkipped }) => isSkipped),
  ).toHaveLength(2);
});

test('large letters with another number are the start of a chapter, and no header', () => {
  const pages = [1, 2, 3].map((one) =>
    page([row(60, 60, `Chapter ${one}`, 20), ...column(60, 110, `text${one}`)]),
  );
  const headers = new Headers();
  pages.forEach((one) => headers.add(one));
  expect(headers.on(pages[1]).size).toBe(0);
});
