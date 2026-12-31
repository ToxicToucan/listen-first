/** Opening things and reading them in, with a pretend library and a pretend PDF. */
import type { Page } from '@/domain/pages';
import { getDesk, goOn, jumpBack, jumpTo, narrator, takeFile, takeText, turnFavorite } from '@/state/desk';

const mockKept: string[] = [];
const mockOpen = { count: 5, broken: 2 };
const mockPage = (number: number): Page => ({
  width: 600,
  height: 800,
  image: `${number}.jpg`,
  rows: [
    {
      x: 40,
      y: 100,
      w: 120,
      h: 12,
      words: [
        { text: 'Page', x: 40, y: 100, w: 30, h: 12 },
        { text: `${number}.`, x: 76, y: 100, w: 10, h: 12 },
      ],
    },
  ],
});
jest.mock('@/storage/library', () => {
  const nothing = () => Promise.resolve();
  const none = () => Promise.resolve([]);
  return {
    library: new Proxy(
      { settings: () => Promise.resolve({}), recent: none, sweep: none, sections: none, pages: none },
      { get: (all: Record<string, unknown>, name: string) => all[name] ?? nothing },
    ),
  };
});
jest.mock('@/files/page-reader', () => ({
  pageReader: {
    openPdf: () =>
      Promise.resolve({
        count: mockOpen.count,
        read: (number: number) =>
          number === mockOpen.broken
            ? Promise.reject(new Error('broken'))
            : Promise.resolve(mockPage(number)),
      }),
  },
}));
jest.mock('@/files/keep', () => ({
  keepFile: (file: string) => file,
  keptFile: () => '',
  keepText: (text: string, _folder: string, name: string) =>
    void mockKept.push(`${name.split('.')[1]}: ${text}`),
}));
jest.mock('@/files/pictures', () => ({ folderOf: (id: string) => id, dropFolder: () => undefined }));
jest.mock('@/files/shared', () => ({ takeShared: () => Promise.resolve([]) }));
jest.mock('@/files/bytes', () => ({ bytesOf: () => Promise.resolve(new Uint8Array()) }));
jest.mock('@/voice/on-phone/kokoro', () => ({ kokoro: {} }));
jest.mock('@/voice/on-phone/phonon', () => ({ phonon: {} }));
jest.mock('@/voice/on-phone/packs', () => ({
  getPack: () => Promise.resolve(false),
  packState: () => ({ kind: 'none' }),
  removePack: () => undefined,
}));
jest.mock('@/voice/phone', () => ({ hushPhone: () => Promise.resolve(), sayOnPhone: () => undefined }));
jest.mock('expo-clipboard', () => ({ getStringAsync: () => Promise.resolve('') }));
let mockId = 0;
jest.mock('expo-crypto', () => ({ randomUUID: () => `id${++mockId}`.padEnd(12, '0') }));

test('a page that does not open keeps its number, and the ones after it theirs', async () => {
  await takeFile('file:///a.pdf', 'a.pdf');
  const { pages, lines } = getDesk();
  expect(pages).toHaveLength(5);
  expect(pages[2].page.rows).toEqual([]);
  expect(pages[3].page.image).toBe('3.jpg');
  expect(lines.map(({ text }) => text)).toEqual(['Page 0.', 'Page 1.', 'Page 3.', 'Page 4.']);
  expect(lines[2].id).toMatch(/^p4:/);
});

test('a tap can be taken back, also after a second one', async () => {
  await takeText('One is here. Two is there. Three is gone.');
  expect(mockKept.at(-1)).toBe('txt: One is here. Two is there. Three is gone.');
  expect(narrator.now).toMatchObject({ status: 'playing', line: 0 });
  jumpTo(1);
  jumpTo(2, 1);
  expect(getDesk().before).toEqual({ line: 0, word: 0 });
  jumpBack();
  expect(narrator.now).toMatchObject({ line: 0, word: 0 });
  expect(getDesk().before).toBeNull();
});

test('going on starts what is open', async () => {
  narrator.pause();
  await goOn();
  expect(narrator.now.status).toBe('playing');
  narrator.pause();
});

test('a star makes a voice a favorite, and a second tap takes it away', () => {
  expect(getDesk().favorites).toContain('phonon/maeve');
  turnFavorite('phonon/maeve');
  expect(getDesk().favorites).not.toContain('phonon/maeve');
  turnFavorite('pokka/clara');
  expect(getDesk().favorites).toContain('pokka/clara');
});
