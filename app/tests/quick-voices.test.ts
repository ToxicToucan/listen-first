import { mostQuick, quickVoices, type QuickVoice } from '@/domain/quick-voices';

const all: QuickVoice[] = Array.from({ length: 14 }, (_, at) => ({
  from: at < 7 ? 'pokka' : 'kokoro',
  id: `v${at}`,
  name: `Voice ${at}`,
  isFrench: at === 3 || at === 4,
}));
const ids = (...[isFrench, favorites, id]: [boolean, string[], string]) =>
  quickVoices(all, isFrench, favorites, { from: 'kokoro', id }).map((one) => one.id);

test('the ones with a star come first, and the one that is used is always there', () => {
  const found = ids(false, ['kokoro/v12', 'pokka/v5', 'pokka/v9'], 'v13');
  expect(found).toHaveLength(mostQuick);
  expect(found.slice(0, 3)).toEqual(['v5', 'v12', 'v0']);
  expect(found.at(-1)).toBe('v13');
  expect(ids(false, [], 'v1').at(-1)).toBe('v10');
});

test('French voices are in a list of their own', () => {
  expect(ids(true, ['pokka/v4'], 'v3')).toEqual(['v4', 'v3']);
});
