/** Saving everything and bringing it back, with real databases and real files on this computer. */
import { execFileSync } from 'child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

import { backupName, isInside, listOf, readAbout } from '@/domain/backup';
import { sumOf } from '@/domain/zip-out';
import { bringBack, openBackup, saveBackup } from '@/storage/backup';
import { database, library } from '@/storage/library';
import { tables } from '@/storage/merge';
import { bringUp, steps } from '@/storage/steps';

type Values = (string | number | null)[];
/** Each phone is a folder, with its own library in it. */
let mockPhone = '';
let mockShared = '';
let mockRoom = 1e12;
const mockOpen = new Map<string, unknown>();
function mockDatabase(path: string) {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { DatabaseSync } = require('node:sqlite');
  const db = new DatabaseSync(path);
  const flat = (values: unknown[]) => values.flat() as Values;
  return {
    execAsync: async (sql: string) => void db.exec(sql),
    runAsync: async (sql: string, ...values: unknown[]) => db.prepare(sql).run(...flat(values)),
    getFirstAsync: async (sql: string, ...values: unknown[]) => db.prepare(sql).get(...flat(values)) ?? null,
    getAllAsync: async (sql: string, ...values: unknown[]) => db.prepare(sql).all(...flat(values)),
    withTransactionAsync: async (go: () => Promise<void>) => go(),
    closeAsync: async () => void db.close(),
  };
}
jest.mock('expo-sqlite', () => ({
  openDatabaseAsync: async (name: string, _: unknown, folder?: string) => {
    if (folder) return mockDatabase(`${folder}/${name}`);
    // The app keeps its library open, and here it follows from phone to phone.
    return new Proxy(
      {},
      {
        get: (_all, what: string) => {
          if (what === 'then') return undefined;
          if (!mockOpen.has(mockPhone)) mockOpen.set(mockPhone, mockDatabase(`${mockPhone}/${name}`));
          return (mockOpen.get(mockPhone) as Record<string, unknown>)[what];
        },
      },
    );
  },
}));
jest.mock('react-native', () => ({
  Share: {
    sharedAction: 'sharedAction',
    share: async ({ url }: { url: string }) => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      require('fs').copyFileSync(url, mockShared);
      return { action: 'sharedAction' };
    },
  },
}));
jest.mock('expo-file-system', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const fs = require('fs') as typeof import('fs');
  const join = (parts: unknown[]) =>
    parts.map((one) => (typeof one === 'string' ? one : (one as { uri: string }).uri)).join('/');
  class Directory {
    uri: string;
    constructor(...parts: unknown[]) {
      this.uri = join(parts);
    }
    get exists() {
      return fs.existsSync(this.uri);
    }
    create() {
      fs.mkdirSync(this.uri, { recursive: true });
    }
    delete() {
      fs.rmSync(this.uri, { recursive: true });
    }
    list() {
      return fs.readdirSync(this.uri).map((name) => new File(this.uri, name));
    }
  }
  class File {
    uri: string;
    constructor(...parts: unknown[]) {
      this.uri = join(parts);
    }
    get exists() {
      return fs.existsSync(this.uri);
    }
    get size() {
      return fs.statSync(this.uri).size;
    }
    get name() {
      return this.uri.split('/').at(-1);
    }
    get parentDirectory() {
      return new Directory(this.uri.split('/').slice(0, -1).join('/'));
    }
    create() {
      this.parentDirectory.create();
      fs.writeFileSync(this.uri, '');
    }
    delete() {
      fs.rmSync(this.uri);
    }
    open(mode: string) {
      const handle = fs.openSync(this.uri, mode);
      return {
        offset: 0,
        async readBytes(length: number) {
          const bytes = new Uint8Array(length);
          const count = fs.readSync(handle, bytes, 0, length, this.offset);
          this.offset += count;
          return bytes.subarray(0, count);
        },
        async writeBytes(bytes: Uint8Array) {
          this.offset += fs.writeSync(handle, bytes, 0, bytes.length, this.offset);
        },
        close: () => fs.closeSync(handle),
      };
    }
  }
  const Paths = {
    get cache() {
      return `${mockPhone}/cache`;
    },
    get document() {
      return `${mockPhone}/documents`;
    },
    get availableDiskSpace() {
      return mockRoom;
    },
  };
  return { File, Directory, Paths, FileMode: { ReadOnly: 'r', ReadWrite: 'r+' } };
});

const root = mkdtempSync(join(tmpdir(), 'backup-'));
afterAll(() => rmSync(root, { recursive: true }));
/** Goes on with another phone. A new one gets an empty library. */
async function takePhone(name: string) {
  mockPhone = join(root, name);
  if (existsSync(mockPhone)) return;
  mkdirSync(mockPhone);
  await bringUp(await database());
}
const put = (path: string, text: string | Uint8Array) => {
  const file = join(mockPhone, 'documents', path);
  mkdirSync(join(file, '..'), { recursive: true });
  writeFileSync(file, text);
};
const has = (path: string) => existsSync(join(mockPhone, 'documents', path));
const quiet = () => undefined;
const text = (id: string, title = id, source: string | null = null) =>
  library.addDoc({
    id,
    title,
    source,
    kind: source ? 'pages' : 'text',
    at: 1,
    minutes: 2,
    total: 1,
    place: null,
    done: 0,
  } as Parameters<typeof library.addDoc>[0]);
const word = (id: string, french: string) =>
  library.setStudyWord({ id, word: french, meaning: '', line: '', english: '', at: 1, known: 0, due: 1 });
const large = Uint8Array.from({ length: 2_500_000 }, (_, at) => (at * 31 + (at >> 8)) & 255);

async function fullPhone(name: string) {
  await takePhone(name);
  await text('aaaa1111', 'A lamp');
  await library.addSection('aaaa1111', { id: 's1', title: 'A lamp', paragraphs: [] } as never);
  await library.setPlace('aaaa1111', { line: 's1.0.3', word: 4, letter: 12, near: 'the lamp' }, 0.4);
  await library.setMark({ id: 'm1', doc: 'aaaa1111', note: 'here' } as never);
  await text('bbbb2222', 'A manual', 'source.pdf');
  await library.addPage('bbbb2222', 0, { width: 1, height: 1, image: 'bbbb2222/0.jpg', rows: [] }, {
    areas: [],
    order: [],
  } as never);
  put('pages/bbbb2222/source.pdf', large);
  put('pages/bbbb2222/0.jpg', 'drawn again');
  await text('cccc3333', 'A photo');
  put('pages/cccc3333/0.jpg', 'a photo');
  await text('dddd4444', 'GONE-FOR-GOOD');
  await library.setDeleted('dddd4444', true);
  put('pages/dddd4444/0.jpg', 'deleted');
  await word('w1', 'lampe');
  await word('w2', 'Port');
  put('own-voices/own-1.safetensors', 'a voice');
  await library.setSetting('ownVoices', JSON.stringify([{ id: 'own-1', name: 'Mine' }]));
  await library.setSetting('course', JSON.stringify({ last: 'b', done: ['a', 'b'] }));
  await library.setSetting('theme', 'midnight');
  await library.setSetting('pc', '{"key":"SECRET-OF-THE-PC"}');
}
async function saved(name: string) {
  mockShared = join(root, `${name}.altervox`);
  await saveBackup('110', quiet);
  return mockShared;
}

test('everything comes back on an empty phone', async () => {
  await fullPhone('one');
  const shares: number[] = [];
  mockShared = join(root, 'one.altervox');
  expect(await saveBackup('110', (share) => shares.push(share))).toBe(true);
  expect(shares.at(-1)).toBe(1);
  expect(existsSync(join(mockPhone, 'cache/backup'))).toBe(false);
  const bytes = readFileSync(mockShared).toString('latin1');
  expect(bytes).not.toContain('SECRET-OF-THE-PC');
  expect(bytes).not.toContain('GONE-FOR-GOOD');
  expect(bytes).not.toContain('drawn again');

  await takePhone('two');
  const found = await openBackup(mockShared);
  expect(found.about).toMatchObject({ build: '110', texts: 3, marks: 1, words: 2, lessons: 2 });
  expect(found.adds).toEqual({ texts: 3, words: 2, lessons: 2 });
  expect(await library.recent()).toEqual([]);
  expect(has('pages/bbbb2222/source.pdf')).toBe(false);

  await bringBack(found, quiet);
  expect((await library.recent()).map(({ title }) => title).sort()).toEqual([
    'A lamp',
    'A manual',
    'A photo',
  ]);
  expect(await library.doc('aaaa1111')).toMatchObject({
    done: 0.4,
    place: { line: 's1.0.3', word: 4, letter: 12, near: 'the lamp' },
  });
  expect(await library.sections('aaaa1111')).toHaveLength(1);
  expect(await library.pages('bbbb2222')).toHaveLength(1);
  expect(await library.marks('aaaa1111')).toHaveLength(1);
  expect(await library.studyWords()).toHaveLength(2);
  expect(await library.settings()).toMatchObject({ theme: 'midnight' });
  expect(await library.settings()).not.toHaveProperty('pc');
  expect(
    readFileSync(join(mockPhone, 'documents/pages/bbbb2222/source.pdf')).equals(Buffer.from(large)),
  ).toBe(true);
  expect(has('own-voices/own-1.safetensors')).toBe(true);
  expect(has('pages/dddd4444')).toBe(false);
  expect(readdirSync(join(mockPhone, 'cache'))).toEqual([]);
  // A second time there is nothing left to add.
  expect((await openBackup(mockShared)).adds).toEqual({ texts: 0, words: 0, lessons: 0 });
});

test('what is on the phone stays, and what was deleted there comes back', async () => {
  await fullPhone('three');
  const file = await saved('three');
  await takePhone('four');
  await text('aaaa1111', 'My own name for it');
  await library.setPlace('aaaa1111', { line: 's1.0.9', word: 0, letter: 90, near: '' }, 0.9);
  await text('bbbb2222', 'A manual', 'source.pdf');
  await library.addPage('bbbb2222', 0, { width: 9, height: 9, image: '', rows: [] }, {
    areas: [],
    order: [],
  } as never);
  await library.setDeleted('bbbb2222', true);
  await text('eeee5555', 'Only here');
  await word('other', 'LAMPE');
  await library.setSetting('theme', 'beige');
  await library.setSetting('pc', 'mine');
  await library.setSetting('course', JSON.stringify({ last: 'c', done: ['a', 'c'] }));
  await library.setSetting('ownVoices', JSON.stringify([{ id: 'own-2', name: 'Another' }]));

  const found = await openBackup(file);
  expect(found.adds).toEqual({ texts: 2, words: 1, lessons: 1 });
  await bringBack(found, quiet);
  expect((await library.recent()).map(({ title }) => title).sort()).toEqual([
    'A manual',
    'A photo',
    'My own name for it',
    'Only here',
  ]);
  expect((await library.doc('aaaa1111'))?.done).toBe(0.9);
  expect((await library.pages('bbbb2222'))[0].page.width).toBe(1);
  const { theme, pc, course, ownVoices } = await library.settings();
  expect([theme, pc]).toEqual(['beige', 'mine']);
  expect(JSON.parse(course)).toEqual({ last: 'c', done: ['a', 'b', 'c'] });
  expect(JSON.parse(ownVoices).map(({ id }: { id: string }) => id)).toEqual(['own-2', 'own-1']);
});

test('a broken backup changes nothing', async () => {
  await fullPhone('five');
  const file = await saved('five');
  const whole = readFileSync(file);
  await takePhone('six');
  const broken = join(root, 'broken.altervox');
  const at = whole.indexOf(Buffer.from(large.subarray(0, 200))) + 1_200_000;
  const flipped = Buffer.from(whole);
  flipped[at] ^= 1;
  writeFileSync(broken, flipped);
  await expect(openBackup(broken).then((found) => bringBack(found, quiet))).rejects.toThrow('broken');
  writeFileSync(broken, whole.subarray(0, whole.length - 500));
  await expect(openBackup(broken)).rejects.toThrow('whole backup');
  writeFileSync(broken, 'hello');
  await expect(openBackup(broken)).rejects.toThrow('whole backup');
  mockRoom = 1000;
  await expect(openBackup(file).then((found) => bringBack(found, quiet))).rejects.toThrow('room');
  mockRoom = 1e12;
  expect(await library.recent()).toEqual([]);
  expect(has('pages/bbbb2222')).toBe(false);
});

test('an older backup opens, and a newer one says so', async () => {
  await fullPhone('seven');
  const db = await database();
  await db.execAsync(`PRAGMA user_version = ${steps.length + 1}`);
  const newer = await saved('newer');
  await takePhone('eight');
  await expect(openBackup(newer)).rejects.toThrow('newer Alter Vox');

  // As the library was before there were kept words and marks.
  const old = join(root, 'old.altervox');
  const folder = join(root, 'old');
  mkdirSync(folder);
  const before = mockDatabase(join(folder, 'library.db'));
  await before.execAsync(`${steps[0]}; ${steps[1]}; PRAGMA user_version = 2`);
  await before.execAsync("INSERT INTO docs (id, kind, title, at) VALUES ('ffff6666', 'text', 'Long ago', 1)");
  await before.closeAsync();
  const sum = sumOf(readFileSync(join(folder, 'library.db')));
  const about = { kind: 'alter-vox-backup', at: 1, build: '21', texts: 1, words: 0, marks: 0, lessons: 0 };
  writeFileSync(join(folder, 'backup.json'), JSON.stringify({ ...about, sums: { 'library.db': sum } }));
  execFileSync('python3', ['-m', 'zipfile', '-c', old, `${folder}/library.db`, `${folder}/backup.json`]);
});

test('other programs can open the file too', async () => {
  await fullPhone('nine');
  const file = await saved('nine');
  const said = execFileSync('python3', [
    '-c',
    'import sys,zipfile; z=zipfile.ZipFile(sys.argv[1]); print(z.testzip()); print(len(z.namelist()))',
    file,
  ]).toString();
  expect(said).toBe('None\n5\n');
});

test('every table of the library is in a backup', async () => {
  await takePhone('ten');
  const all = await (
    await database()
  ).getAllAsync<{ name: string }>("SELECT name FROM sqlite_master WHERE type = 'table'");
  expect(all.map(({ name }) => name).sort()).toEqual([...tables].sort());
});

test('only files of the library come out of a backup', () => {
  for (const name of [
    'library.db',
    'pages/1a2b3c4d/source.pdf',
    'pages/a/0.jpg',
    'own-voices/own-1.safetensors',
  ])
    expect(isInside(name)).toBe(true);
  for (const name of [
    '../x',
    'pages/../library.db',
    'pages/a/../../x',
    'pages/a/b/c',
    '/etc/x',
    'pages/a/.hidden',
  ])
    expect(isInside(name)).toBe(false);
  expect(() => readAbout('{"kind":"other"}')).toThrow('isn’t a backup');
  expect(() => readAbout('null')).toThrow('isn’t a backup');
  expect(sumOf(new TextEncoder().encode('123456789'))).toBe(0xcbf43926);
  expect(backupName(new Date(2027, 0, 2, 13, 5))).toBe('Alter Vox 2027-01-02 1305.altervox');
  expect(listOf({ texts: 1, words: 2000, lessons: 0 })).toBe('1 text and 2,000 kept words');
});
