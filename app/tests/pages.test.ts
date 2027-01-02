import {
  isPlain,
  mendRows,
  pageLines,
  readingOf,
  splitRows,
  touched,
  type Page,
  type Row,
} from '@/domain/pages';

const letter = 6;
const row = (text: string, x: number, y: number, h = 10): Row => {
  let at = x;
  const words = text.split(' ').map((word) => {
    const box = { text: word, x: at, y, w: word.length * letter, h };
    at += box.w + letter;
    return box;
  });
  return { x, y, w: at - letter - x, h, words };
};
const page = (rows: Row[]): Page => ({ width: 600, height: 800, image: '', rows });

const left = [
  'Orla has wound the clockwork every',
  'evening for many long years now and',
  'she counts the turns while she does',
];
const rightSide = [
  'it out loud, because of one bad night.',
  'Ships do not need her any more today.',
  'They have a new beacon on the bay.',
];

test('reads two columns one after the other, also when a row runs across both', () => {
  const rows = splitRows(
    left.map((text, number) => {
      const [a, b] = [row(text, 50, 100 + number * 14), row(rightSide[number], 330, 100 + number * 14)];
      return { x: 50, y: a.y, w: 520, h: 10, words: [...a.words, ...b.words] };
    }),
  );
  const one = page([row('The last lamp on Gull Point', 50, 40, 24), ...rows, row('12', 540, 770)]);
  const reading = readingOf(one);
  expect(reading.areas).toHaveLength(3);
  expect(isPlain(reading)).toBe(false);
  const lines = pageLines([one], [reading]);
  // The sentence goes on in the second column, and the page number is skipped.
  expect(lines.map(({ text }) => text)).toEqual([
    'The last lamp on Gull Point',
    'Orla has wound the clockwork every evening for many long years now and she counts the turns while she does it out loud, because of one bad night.',
    'Ships do not need her any more today.',
    'They have a new beacon on the bay.',
  ]);
  expect(lines[0].isHead).toBe(true);
  const loud = lines[1].words.findIndex(({ say }) => say === 'loud,');
  expect(lines[1].spots[loud].x).toBeGreaterThan(330);
  expect(touched(lines, 0, lines[1].spots[loud].x + 2, lines[1].spots[loud].y + 2)).toEqual({
    line: 1,
    word: loud,
  });
  expect(touched(lines, 0, 300, 700)).toBeNull();
});

test('one column is plain, and a sentence goes on overleaf', () => {
  const first = page(
    ['It was late when the boat came in and', 'nobody on the wall had seen it until the'].map((text, n) =>
      row(text, 60, 80 + n * 14),
    ),
  );
  const second = page(
    ['bell rang twice.', 'Then they all ran.'].map((text, n) => row(text, 60, 80 + n * 14)),
  );
  const readings = [first, second].map((page) => readingOf(page));
  expect(readings.every(isPlain)).toBe(true);
  const lines = pageLines([first, second], readings);
  expect(lines[0].text).toBe(
    'It was late when the boat came in and nobody on the wall had seen it until the bell rang twice.',
  );
  expect(new Set(lines[0].spots.map(({ page: number }) => number))).toEqual(new Set([0, 1]));
});

test('a word that was cut at the end of a row is whole again', () => {
  const one = page([
    row('She keeps the letters in the cup-', 60, 80),
    row('board where they stay dry.', 60, 94),
  ]);
  const [line] = pageLines([one], [readingOf(one)]);
  expect(line.text).toContain('in the cupboard where');
  expect(line.spots[line.words.findIndex(({ say }) => say === 'where')].y).toBe(94);
  expect(line.spots).toHaveLength(line.words.length);
});

test('mends rows that came in parts, also ones cut inside a word, and leaves columns apart', () => {
  const rows = [
    ...left.map((text, number) => row(text, 50, 100 + number * 14)),
    ...rightSide.map((text, number) => row(text, 330, 100 + number * 14)),
  ];
  const cut = rows.flatMap((one, number) => {
    const { words, y, h } = one;
    if (number % 2) return [one];
    const at = 3;
    const part = (some: Row['words']): Row => ({
      x: some[0].x,
      y,
      h,
      w: some.at(-1)!.x + some.at(-1)!.w - some[0].x,
      words: some,
    });
    const { text, x, w } = words[at];
    const start = { ...words[at], text: text.slice(0, 1), w: letter };
    const end = { ...words[at], text: text.slice(1), x: x + letter, w: w - letter };
    return [part([end, ...words.slice(at + 1)]), part([...words.slice(0, at), start])];
  });
  expect(cut.length).toBeGreaterThan(rows.length);
  const said = (all: Row[]) => all.map(({ words }) => words.map(({ text }) => text).join(' ')).sort();
  expect(said(mendRows(cut))).toEqual(said(rows));
  expect(readingOf(page(mendRows(cut))).areas).toHaveLength(2);
});

test('a title of two rows is one, and the marks of notes are neither a block nor read', () => {
  const one = page([
    row('The last lamp that burned', 120, 40, 20),
    row('on Gull Point', 170, 62, 20),
    row('*', 262, 98, 6),
    ...left.map((text, number) => row(text, 50, 100 + number * 14)),
    row('3', 210, 112, 6),
  ]);
  const reading = readingOf(one);
  expect(reading.areas).toHaveLength(2);
  expect(pageLines([one], [reading]).map(({ text }) => text)).toEqual([
    'The last lamp that burned on Gull Point',
    left.join(' '),
  ]);
});

test('each entry of a table of contents stands by itself', () => {
  const one = page([row('Lamps ........ 2', 50, 100), row('Oil ........ 14', 50, 114)]);
  const two = page([row('Lamps', 50, 100), ...left.map((text, number) => row(text, 50, 130 + number * 14))]);
  const lines = pageLines([one, two], [readingOf(one), readingOf(two)]);
  expect(lines.map(({ text }) => text).slice(0, 3)).toEqual(['Lamps ........ 2', 'Oil ........ 14', 'Lamps']);
});

test('a long book without a full stop is ready in time', () => {
  const pages = Array.from({ length: 150 }, () =>
    page(
      Array.from({ length: 30 }, (_, at) =>
        row('the lamp turned all night and nobody saw it', 50, 80 + at * 14),
      ),
    ),
  );
  const began = Date.now();
  const lines = pageLines(
    pages,
    pages.map((one) => readingOf(one)),
  );
  expect(Date.now() - began).toBeLessThan(5000);
  expect(lines.flatMap(({ spots }) => spots)).toHaveLength(150 * 30 * 9);
});
