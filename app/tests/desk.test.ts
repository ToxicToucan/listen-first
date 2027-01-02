/** Opening things and reading them in, with a pretend library and a pretend PDF. */
import type { Page } from '@/domain/pages';
import {
  changeExtras,
  finishPicking,
  getDesk,
  goOn,
  openDoc,
  jumpBack,
  jumpTo,
  movePage,
  narrator,
  pickPage,
  removePage,
  setComic,
  setNever,
  setOwnSound,
  setPasteMode,
  setSpeed,
  turnPin,
  removeDoc,
  takeFile,
  takeFiles,
  takeLink,
  takePage,
  takeText,
  takeWanted,
  takeWritten,
  toggleNext,
  translateBegin,
  turnFavorite,
  translateDone,
  translateShows,
} from '@/state/desk';

const mockKept: string[] = [];
/** Answers of the library for one test. */
const mockLibrary: Record<string, unknown> = {};
const mockOpen = { count: 5, broken: 2 };
const mockPage = (number: number): Page => ({
  width: 600,
  height: 800,
  image: `${number}.jpg`,
  rows: [
    {
      x: 40,
      y: 300,
      w: 120,
      h: 12,
      words: [
        { text: 'Page', x: 40, y: 300, w: 30, h: 12 },
        { text: `${number}.`, x: 76, y: 300, w: 10, h: 12 },
      ],
    },
  ],
});
jest.mock('@/storage/library', () => {
  const nothing = () => Promise.resolve();
  const none = () => Promise.resolve([]);
  return {
    library: new Proxy(
      { settings: () => Promise.resolve({}), recent: none, sections: none, pages: none },
      { get: (all: Record<string, unknown>, name: string) => mockLibrary[name] ?? all[name] ?? nothing },
    ),
  };
});
jest.mock('@/files/page-reader', () => ({
  pageReader: {
    openPhoto: (file: string) =>
      Promise.resolve({ count: 1, read: () => Promise.resolve(mockPage(Number(/\d/.exec(file)))) }),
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
  placeOwnVoices: () => Promise.resolve(),
  dropOwnVoice: () => Promise.resolve(null),
}));
// The sounds of a deck from Anki.
jest.mock('@/voice/sample', () => ({ turnSample: () => undefined, stopSample: () => undefined }));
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

const texts = () => getDesk().lines.map(({ text }) => text);

test('pictures become one comic, and its pages can be moved, added and taken out', async () => {
  const photos = (...all: number[]) => all.map((one) => ({ file: `file:///${one}.jpg`, name: 'Photo.jpg' }));
  await takeFiles(photos(1, 2, 3), { kind: 'comic' });
  expect(getDesk().pages.every(({ reading }) => reading.comic === 'left')).toBe(true);
  expect(getDesk().doc?.title).toBe('A comic');
  expect(getDesk().pages).toHaveLength(3);
  finishPicking();
  narrator.pause();
  expect(texts()).toEqual(['Page 1.', 'Page 2.', 'Page 3.']);
  narrator.seek(2);

  pickPage(2);
  setComic('left');
  movePage(-1);
  expect(texts()).toEqual(['Page 1.', 'Page 3.', 'Page 2.']);
  // The voice is still at the same words.
  expect(narrator.now.line).toBe(1);
  expect(getDesk().picking).toBe(1);

  await takeFile('file:///4.jpg', 'Pasted picture.jpg', '', { isAdding: true });
  expect(texts()).toEqual(['Page 1.', 'Page 3.', 'Page 2.', 'Page 4.']);
  removePage();
  expect(texts()).toEqual(['Page 1.', 'Page 2.', 'Page 4.']);
  getDesk().note?.undo?.();
  expect(texts()).toEqual(['Page 1.', 'Page 3.', 'Page 2.', 'Page 4.']);

  // A comic takes no text, and what isn't added is something new.
  const pages = getDesk().doc?.id;
  await takeText('Some words.', undefined, true);
  expect(getDesk().doc?.id).toBe(pages);
  await takeFiles(photos(5), { kind: 'page' });
  expect(getDesk().doc?.id).not.toBe(pages);
  expect(getDesk().pages.map(({ reading }) => reading.comic)).toEqual([undefined]);

  // One that came in as the wrong thing is changed as a whole.
  await takeFiles(photos(6, 7), { kind: 'comic' });
  setComic(undefined);
  expect(getDesk().pages.map(({ reading }) => reading.comic)).toEqual([undefined, undefined]);
  setComic('right');
  expect(getDesk().pages.map(({ reading }) => reading.comic)).toEqual(['right', 'right']);
  finishPicking();
  narrator.pause();
});

test('text goes at the end of the text that is open, only when that is asked for', async () => {
  await takeText('The first part.');
  const first = getDesk().doc?.id;
  await takeText('The second part.', undefined, true);
  expect(getDesk().doc?.id).toBe(first);
  expect(getDesk().sections).toHaveLength(2);
  await takeText('Something else.');
  expect(getDesk().doc?.id).not.toBe(first);
  narrator.pause();
});

test('what was written is changed in place, and a heard page is an article', async () => {
  mockLibrary.recent = () => Promise.resolve([getDesk().doc]);
  const id = await takeWritten({ text: 'My first words.', doc: null });
  expect(id).toBe(getDesk().doc?.id);
  expect(await takeWritten({ text: 'My other words. And more.', doc: id })).toBe(id);
  expect(texts()).toEqual(['My other words.', 'And more.']);
  expect(getDesk().doc?.title).toBe('My other words. And more');
  expect(await takeWritten({ text: 'A new sheet.', doc: null })).not.toBe(id);
  delete mockLibrary.recent;

  await takePage(
    '<h1>The lamp</h1><p data-unseen>Subscribe now.</p><p>It is wound every evening by hand.</p>',
  );
  expect(texts()).toEqual(['The lamp', 'It is wound every evening by hand.']);
  narrator.pause();
});

test('a word is said as asked, at once, and the voice stays where it is', async () => {
  await takeText('Orla waits. Ruaridh is here.');
  jumpTo(1);
  changeExtras({ sayings: true, says: [{ word: 'Ruaridh', say: 'Rory' }] });
  expect(getDesk().lines[1].words[0].say).toBe('Rory');
  expect(narrator.now).toMatchObject({ status: 'playing', line: 1 });
  changeExtras({ sayings: false });
  expect(getDesk().lines[1].words[0].say).toBe('Ruaridh');
});

test('the voice waits for the translation, and goes on from the sentence that was shown', async () => {
  await takeText('Le petit chat est là. Il dort dans la maison.');
  translateShows(translateBegin());
  expect(narrator.now.status).toBe('paused');
  translateShows(1);
  translateDone();
  expect(narrator.now).toMatchObject({ status: 'playing', line: 1, word: 0 });
  narrator.pause();
  translateShows(translateBegin());
  translateDone();
  expect(narrator.now.status).toBe('paused');
});

test('a sentence is never read again, until it is brought back', async () => {
  await takeText('Read it in the app. The lamp went out. Read it in the app.');
  setNever('Read it in the app.', true);
  expect(getDesk().lines.map(({ isSkipped }) => !!isSkipped)).toEqual([true, false, true]);
  expect(texts()).toHaveLength(3);
  setNever('Read it in the app.', false);
  expect(getDesk().lines.some(({ isSkipped }) => isSkipped)).toBe(false);
  narrator.pause();
});

test('what waits doesn’t cut off what is read, and begins by itself when that is over', async () => {
  setPasteMode('new');
  await takeText('The first text is being read now.');
  const first = getDesk().doc!;
  expect(narrator.now.status).toBe('playing');
  setPasteMode('next');
  await takeText('The second text waits.');
  await takeText('And so does the third.');
  // A PDF waits too, with its order guessed.
  await takeFile('later.pdf', 'Later.pdf');
  setPasteMode('new');
  expect(getDesk().next).toHaveLength(3);
  expect(getDesk().busy).toBeNull();
  toggleNext(getDesk().next[2]);
  expect(getDesk().doc!.id).toBe(first.id);
  expect(narrator.now.status).toBe('playing');
  const [second, third] = getDesk().next;
  expect(third).toBeDefined();

  toggleNext(second);
  expect(getDesk().next).toEqual([third]);
  toggleNext(second);
  expect(getDesk().next).toEqual([third, second]);

  const doc = { ...first, id: third, title: 'Third' };
  mockLibrary.doc = (id: string) => Promise.resolve({ ...doc, id });
  mockLibrary.sections = () =>
    Promise.resolve([{ id: 's', title: 'Third', paragraphs: [{ text: 'And so does the third.' }] }]);
  mockLibrary.recent = () => Promise.resolve([doc, { ...doc, id: second }]);
  await openDoc(second, false);
  expect(getDesk().next).toEqual([third]);
  narrator.play();
  narrator.setSleep({ until: Date.now() + 60_000 });
  await narrator.onEnd!();
  expect(getDesk().doc!.id).toBe(third);
  expect(getDesk().next).toEqual([]);
  expect(narrator.now.status).toBe('playing');
  expect(narrator.onEnd!()).toBeNull();
});

test('a star makes a voice a favorite, and a second tap takes it away', () => {
  expect(getDesk().favorites).toContain('phonon/maeve');
  turnFavorite('phonon/maeve');
  expect(getDesk().favorites).not.toContain('phonon/maeve');
  turnFavorite('pokka/clara');
  expect(getDesk().favorites).toContain('pokka/clara');
});

test('French from another app opens on Translate while French is on, and English is read', async () => {
  const share = async (text: string) => {
    takeLink(`altervox://shared?text=${encodeURIComponent(text)}`);
    await new Promise((done) => setTimeout(done, 20));
  };
  const french = 'Le chat dort dans la cuisine. Il ne veut pas sortir ce matin.';
  await share(french);
  expect(takeWanted()).toBe('/read');
  changeExtras({ french: true });
  await share(french);
  expect(takeWanted()).toEqual({ pathname: '/translate', params: { line: 0 } });
  expect(texts()[0]).toBe('Le chat dort dans la cuisine.');
  expect(narrator.now.status).not.toBe('playing');
  await share('The cat sleeps in the kitchen. It does not want to go out.');
  expect(takeWanted()).toBe('/read');
  // What is pasted is read, in any language.
  await takeText(french);
  expect(takeWanted()).toBe('/read');
  changeExtras({ french: false });
  narrator.pause();
});

test('a text keeps its own speed, and the others keep theirs', async () => {
  const saved: Record<string, string> = {};
  mockLibrary.setSetting = (name: string, value: string) => Promise.resolve(void (saved[name] = value));
  await takeText('A French story that is read slowly.');
  const story = getDesk().doc!;
  setSpeed(1.5);
  setOwnSound(true);
  setSpeed(0.75);
  expect(saved.speed).toBe('1.5');
  expect(JSON.parse(saved[`sound ${story.id}`])).toMatchObject({ speed: 0.75 });
  await takeText('An article that is read fast.');
  expect(narrator.now.speed).toBe(1.5);
  expect(getDesk().hasOwnSound).toBe(false);
  mockLibrary.doc = () => Promise.resolve(story);
  await openDoc(story.id);
  expect(narrator.now.speed).toBe(0.75);
  expect(getDesk().hasOwnSound).toBe(true);
  setOwnSound(false);
  expect(narrator.now.speed).toBe(1.5);
  setSpeed(1);
  turnPin(story.id);
  expect(saved.pins).toBe(JSON.stringify([story.id]));
  turnPin(story.id);
  for (const name of ['setSetting', 'doc']) delete mockLibrary[name];
});

test('a text that can’t be saved says so, and another try saves it', async () => {
  jest.useFakeTimers();
  let isFull = true;
  const added: string[] = [];
  mockLibrary.addText = ({ title }: { title: string }) =>
    isFull ? Promise.reject(new Error('full')) : Promise.resolve(void added.push(title));
  const taking = takeText('This one has no room.');
  await jest.advanceTimersByTimeAsync(1500);
  await taking;
  expect(getDesk().note).toMatchObject({ label: 'Try again' });
  isFull = false;
  getDesk().note!.undo!();
  await jest.advanceTimersByTimeAsync(10);
  expect(added).toEqual(['This one has no room']);
  expect(getDesk().note?.text).toBe('Saved.');
  delete mockLibrary.addText;
  jest.useRealTimers();
});

test('a deleted text closes and can come back', async () => {
  await takeText('This goes and comes back.');
  const doc = getDesk().doc!;
  const asked: boolean[] = [];
  mockLibrary.setDeleted = (_: string, isDeleted: boolean) => Promise.resolve(void asked.push(isDeleted));
  await removeDoc(doc);
  expect(getDesk().doc).toBeNull();
  getDesk().note!.undo!();
  await Promise.resolve();
  expect(asked).toEqual([true, false]);
  delete mockLibrary.setDeleted;
});
