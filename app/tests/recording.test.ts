/** A recording from the files that were picked to the sound of each line, with a pretend iPhone. */
import { startingAt, within } from '@/domain/both';
import { sectionLines } from '@/domain/doc';
import { adding } from '@/state/adding';
import { getDesk, narrator, takeFiles, takeWanted } from '@/state/desk';
import { linesOfOne } from '@/state/one';
import { makeRecording, takeOwnText, takeParts, takeWhatWasHeard } from '@/state/recording';
import { setExtras } from '@/state/extras';

const mockRead: [number, number][] = [];
const mockSaid: string[] = [];
const mockHeard = 'bonjour à tous le vent se lève sur le port orla monte les marches de la tour';
const mockFailing = { keep: false, read: false };
jest.mock('@/files/sound-files', () => ({
  soundFiles: {
    keep: async () => {
      if (mockFailing.keep) throw new Error('no sound');
      return 20;
    },
    drop: () => undefined,
    read: async (_name: string, from: number, to: number) => {
      if (mockFailing.read) throw new Error('gone');
      mockRead.push([from, to]);
      return new Uint8Array(480);
    },
    hearing: async () => 'ready',
    hear: async () => mockHeard.split(' ').map((word, at) => [word, at, at + 0.9]),
    stopHearing: () => undefined,
  },
}));
jest.mock('@/storage/library', () => ({
  library: new Proxy(
    {},
    {
      get: (_, name: string) => async () =>
        name === 'settings' ? {} : ['recent', 'sweep', 'sections', 'pages'].includes(name) ? [] : undefined,
    },
  ),
}));
jest.mock('@/files/pictures', () => ({ folderOf: (id: string) => id, dropFolder: () => undefined }));
jest.mock('@/files/shared', () => ({ takeShared: () => Promise.resolve([]) }));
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
jest.mock('expo-clipboard', () => ({ getStringAsync: () => Promise.resolve('') }));
let mockId = 0;
jest.mock('expo-crypto', () => ({ randomUUID: () => `id${++mockId}`.padEnd(12, '0') }));
jest.mock('@/files/keep', () => ({}));
jest.mock('@/files/page-reader', () => ({}));
jest.mock('@/voice/lock-screen', () => ({ lockScreen: null }));
jest.mock('@/voice/phone', () => ({
  hushPhone: () => Promise.resolve(),
  phoneVoices: async () => [],
  sayOnPhone: (text: string, _voice: null, _speed: number, { onDone }: { onDone: () => void }) => {
    mockSaid.push(text);
    setTimeout(onDone, 1);
  },
}));
jest.mock('@/voice/player', () => {
  let place: { line: number; seconds: number; isDry: boolean } | null = null;
  return {
    player: {
      onMoved: () => undefined,
      onLost: () => undefined,
      add: (line: number, _sound: Uint8Array, from: number) => (place = { line, seconds: from, isDry: true }),
      clear: () => (place = null),
      place: () => place,
      setSpeed: () => true,
    },
  };
});

const text = 'Le vent se lève sur le port. Orla monte les marches de la tour.';
const sound = { file: 'file:///x/Un_episode.mp3', name: 'Un_episode.mp3' };
const later = (seconds: number) => new Promise((done) => setTimeout(done, seconds * 1000));
beforeEach(() => {
  mockRead.length = 0;
  mockSaid.length = 0;
  Object.assign(mockFailing, { keep: false, read: false });
});
afterEach(() => narrator.close());

test('a recording opens beside its text, and plays without any voice', async () => {
  await takeParts([sound]);
  takeOwnText(`# Transcription\n\n${text}`);
  expect(await makeRecording()).toBe(true);
  const { doc, lines } = getDesk();
  expect(doc?.title).toBe('Un episode');
  expect(lines.map(({ isSkipped }) => !!isSkipped)).toEqual([true, false, false]);
  expect(narrator.now).toMatchObject({ status: 'idle', line: 1 });
  narrator.play();
  await later(0.4);
  expect(narrator.now.status).toBe('finished');
  expect(mockSaid).toEqual([]);
  expect(mockRead).toEqual([
    [2.88, 9.9],
    [9.9, 18.4],
  ]);
});

test('a part of a line is a part of the sound', async () => {
  const [line] = getDesk().lines.slice(1);
  expect(within(line, 8, 15).heard).toMatchObject({ from: 4.94, to: 6.96 });
  expect(startingAt(line, 8).heard).toMatchObject({ from: 4.94 });
  expect(within(line, 0, line.text.length).heard).toEqual(line.heard);
  // On the page for one sentence too.
  expect(linesOfOne(line.text, 'fr')[0].heard).toEqual(line.heard);
  expect(linesOfOne('Une autre phrase.', 'fr')[0].heard).toBeUndefined();
});

test('the phone reads a line when the recording is gone', async () => {
  mockFailing.read = true;
  narrator.open(getDesk().lines, 'Un episode', 1);
  narrator.play();
  await later(0.6);
  expect(narrator.now.status).toBe('finished');
  expect(mockSaid).toHaveLength(2);
});

test('without a text, what was heard is the text', async () => {
  await takeParts([sound]);
  expect(await makeRecording()).toBe(true);
  expect(getDesk().sections[0].paragraphs).toEqual([{ text: mockHeard, isHead: false }]);
});

test('a text of something else is told, and what was heard can take its place', async () => {
  await takeParts([sound]);
  takeOwnText('La réunion de demain est annulée parce que notre directeur est malade.');
  expect(await makeRecording()).toBe(false);
  expect(adding.get()).toMatchObject({ isOther: true, step: 'pick' });
  expect(await takeWhatWasHeard()).toBe(true);
  expect(adding.get().sound).toBeNull();
});

test('a file without sound says so', async () => {
  mockFailing.keep = true;
  await takeParts([{ ...sound, file: 'file:///x/other.mp3' }]);
  expect(await makeRecording()).toBe(false);
  expect(adding.get().problem).toMatch(/sound/);
});

test('from Home it goes to its page, once the extra is on', async () => {
  await takeFiles([sound]);
  expect(takeWanted()).toBeNull();
  expect(getDesk().note?.label).toBe('Switch it on');
  setExtras({ recordings: true });
  await takeFiles([sound]);
  expect(takeWanted()).toBe('/recording');
  expect(adding.get().waiting).toHaveLength(1);
});

test('the lines of a section stay the same objects', () => {
  const [section] = getDesk().sections;
  expect(sectionLines(section)).toBe(sectionLines(section));
});
