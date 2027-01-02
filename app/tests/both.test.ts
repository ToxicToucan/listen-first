import { lineOn, litOn, startingAt, wordAt } from '@/domain/both';
import { linesIn } from '@/domain/text';
import { isLit, tapLight, tapsOn } from '@/domain/taps';
import { translationOf } from '@/domain/translation';

const [line] = linesIn('Le robot est perdu !', 'fr', 'fr');
const found = translationOf(
  line.text,
  'fr',
  {
    text: 'The robot is lost!',
    marks: [
      { from: 0, to: 3, first: 0, last: 0 },
      { from: 4, to: 9, first: 1, last: 1 },
      { from: 10, to: 17, first: 2, last: 3 },
    ],
  },
  new Map(),
);

test('shows a line on both sides', () => {
  expect(lineOn('fr', line, undefined)).toBe(line);
  expect(lineOn('en', line, undefined)).toBe(null);
  expect(lineOn('en', line, found)).toMatchObject({
    text: 'The robot is lost!',
    language: 'en',
    para: line.para,
  });
  expect(lineOn('en', line, found)).toBe(lineOn('en', line, found));
});

test('lights the word that is said, and what it became', () => {
  const words = (side: 'fr' | 'en', said: 'fr' | 'en', word: number) =>
    litOn(side, said, word, line, found).map(({ from, to }) =>
      lineOn(side, line, found)!.text.slice(from, to),
    );
  expect(words('fr', 'fr', 1)).toEqual(['robot']);
  expect(words('en', 'fr', 1)).toEqual(['robot']);
  expect(words('fr', 'en', 3).join(' ')).toMatch(/est perdu/);
  expect(words('en', 'en', 9)).toEqual([]);
  expect(litOn('en', 'fr', 1, line, undefined)).toEqual([]);
});

test('reads on from a word in the middle', () => {
  const letter = line.text.indexOf('est');
  expect(wordAt(line, letter)).toBe(2);
  expect(wordAt(line, 0)).toBe(0);
  const { words } = startingAt(line, letter);
  expect(
    words
      .map(({ say }) => say)
      .join(' ')
      .trim(),
  ).toMatch(/^est perdu/);
  expect(words).toHaveLength(line.words.length);
});

test('a tap lights a word on both sides, and English opens the French it stands for', () => {
  const on = (side: 'fr' | 'en', name: string) => {
    const text = side === 'fr' ? found.french : found.english;
    return tapsOn(found, side).find(({ from, to }) => text.slice(from, to) === name)!;
  };
  const lit = (side: 'fr' | 'en', name: string) => {
    const tapped = { found, tap: on(side, name) };
    return [
      tapLight(tapped, 'fr').map(({ from, to }) => found.french.slice(from, to)),
      tapLight(tapped, 'en').map(({ from, to }) => found.english.slice(from, to)),
    ];
  };
  expect(lit('fr', 'robot')).toEqual([['robot'], ['robot']]);
  expect(lit('fr', 'perdu')).toEqual([['est perdu'], ['is lost']]);
  expect(lit('en', 'is')).toEqual([['est perdu'], ['is lost']]);
  expect(on('en', 'robot').word?.word).toBe('robot');
  const plain = { ...found, frenchPieces: [], englishPieces: [] };
  const [the] = tapsOn(plain, 'en');
  expect(the.word).toBe(null);
  expect(tapLight({ found: plain, tap: the }, 'fr')).toEqual([]);
  expect(tapLight({ found: plain, tap: the }, 'en')).toMatchObject([{ from: 0, to: 3 }]);
  const tapped = { found, tap: on('fr', 'robot'), line: 1 };
  expect(isLit(tapped, { found, tap: on('fr', 'robot'), line: 1 })).toBe(true);
  expect(isLit(tapped, { found, tap: on('fr', 'robot'), line: 2 })).toBe(false);
  expect(isLit(tapped, { found, tap: on('en', 'robot'), line: 1 })).toBe(true);
  expect(isLit(tapped, { found, tap: on('fr', 'perdu'), line: 1 })).toBe(false);
});
