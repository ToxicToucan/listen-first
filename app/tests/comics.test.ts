import { bubblesOf, comicOrder, pageLines, readingOf, type Page, type Row } from '@/domain/pages';

/** Rows of a bubble, each in the middle of `x`. */
const bubble = (x: number, y: number, rows: string[]): Row[] =>
  rows.map((text, number) => {
    const w = text.length * 6;
    let at = x - w / 2;
    const words = text.split(' ').map((word) => {
      const box = { text: word, x: at, y: y + number * 14, w: word.length * 6, h: 11 };
      at += (word.length + 1) * 6;
      return box;
    });
    return { x: x - w / 2, y: y + number * 14, w, h: 11, words };
  });
const page = (rows: Row[]): Page => ({ width: 850, height: 1100, image: '', rows });
/** Two rows of panels: two bubbles in the middle one, three in the right one, and one below on the left. */
const panels = page([
  ...bubble(400, 60, ['ATTENTION !', 'MESSAGE', 'POUR', "L'ESPACE"]),
  ...bubble(370, 175, ['PROCHE', 'DE LA BASE :', 'QUARANTE']),
  ...bubble(230, 550, ['ATTENTION !', 'ZONE', 'ZERO']),
  ...bubble(760, 82, ['MESSAGE', 'IMMÉDIAT']),
  ...bubble(720, 178, ['PROCHE', 'DE LA BASE :']),
  ...bubble(690, 270, ['BIEN !']),
]);
const starts = (comic: 'left' | 'right') =>
  pageLines([panels], [readingOf(panels, comic)])
    .filter(({ para }, at, all) => all[at - 1]?.para !== para)
    .map(({ text }) => text.split(' ').slice(0, 2).join(' '));

test('a comic is read in rows of panels', () => {
  expect(starts('left')).toEqual([
    'Attention !',
    'Proche de',
    'Message immédiat',
    'Proche de',
    'Bien !',
    'Attention !',
  ]);
  expect(starts('right')).toEqual([
    'Message immédiat',
    'Proche de',
    'Bien !',
    'Attention !',
    'Proche de',
    'Attention !',
  ]);
});

test('a bubble that was found in pieces is one again', () => {
  const [top, ...rest] = bubble(100, 20, ['OÙ EST', 'LE PETIT', 'ROBOT ?']);
  const halves = [
    { ...top, w: 12, words: [top.words[0]] },
    { ...top, x: top.words[1].x, w: 18, words: [top.words[1]] },
  ];
  expect(bubblesOf([...rest, ...halves])).toHaveLength(1);
});

test('bubbles never run into each other, and a cut word is whole', () => {
  const one = page([...bubble(100, 20, ['UNE LU-', 'MIÈRE']), ...bubble(300, 20, ['JE VOIS'])]);
  const lines = pageLines([one, one], [readingOf(one, 'left'), readingOf(one, 'left')]);
  expect(lines.map(({ text }) => text)).toEqual(['Une lumière', 'Je vois', 'Une lumière', 'Je vois']);
  expect(lines[0].spots[1]).toMatchObject({ page: 0, y: 20 });
});

test('panels like steps go from the top', () => {
  const box = (x: number, y: number) => ({ x, y, w: 100, h: 100, rows: [] });
  expect(comicOrder([box(60, 50), box(0, 0)], 'left')).toEqual([1, 0]);
});
