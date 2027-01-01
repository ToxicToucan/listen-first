import { contrast, distance, themeIds, themes } from '@/ui/theme';

jest.mock('@/state/desk', () => ({}));

const isMono = (id: string) => id === 'phosphor' || id === 'onebit';

test.each(themeIds)('%s can be read, and its light is easy to see', (id) => {
  const theme = themes[id];
  const words: [string, string][] = [
    [theme.text, theme.surface],
    [theme.muted, theme.surface],
    [theme.heading, theme.surface],
    [theme.danger, theme.surface],
    [theme.done, theme.surface],
    [theme.onBackground, theme.background],
    [theme.onBackgroundMuted, theme.background],
    [theme.pageTitle, theme.background],
    [theme.onHeader, theme.header],
    [theme.barTitle, theme.isSolid ? theme.stripe : theme.header],
    [theme.onBarMuted, theme.bar],
    [theme.onBarDeck, theme.bar],
    [theme.onKey, theme.key],
    [theme.onAccent, theme.accent],
    [theme.onSelected, theme.selected],
    [theme.onLit, theme.lit],
    [theme.onWord, theme.word],
    ...theme.phrases.map((color): [string, string] => [color, theme.surface]),
  ];
  // 4.45 is 4.5 on a screen. Titles are large.
  expect(words.map(([color, on], at) => [at, contrast(color, on) >= (at === 9 ? 3 : 4.45)])).toEqual(
    words.map((_, at) => [at, true]),
  );
  expect(new Set(theme.phrases).size).toBe(5);
  for (const color of theme.phrases) expect(contrast(color, theme.phraseLit)).toBeGreaterThan(3);
  expect(contrast(theme.phraseLit, theme.surface)).toBeGreaterThan(1.12);
  // What is from the deck has to look different from the words around it.
  expect(distance(theme.onBarDeck, theme.onBar)).toBeGreaterThan(75);
  expect(contrast(theme.word, theme.lit)).toBeGreaterThan(2.4);
  expect(contrast(theme.lit, theme.surface)).toBeGreaterThan(isMono(id) ? 1.4 : 1.15);
});
