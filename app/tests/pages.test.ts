import { isPlain, pageLines, readingOf, splitRows, touched, type Page, type Row } from '@/domain/pages';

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
  const readings = [first, second].map(readingOf);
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
