/** Makes the file of a backup, and opens one. It goes nowhere by itself: the iPhone asks where to. */

import { Directory, File, FileMode, Paths, type FileHandle } from 'expo-file-system';
import { openDatabaseAsync } from 'expo-sqlite';
import { Share } from 'react-native';

import {
  backupName,
  inside,
  isInside,
  isVoice,
  NotABackup,
  oldCopies,
  readAbout,
  textOf,
  type About,
  type Adds,
} from '@/domain/backup';
import { backupFolder } from '@/files/backup-folder';
import { entriesIn, type Entry } from '@/domain/zip';
import { endOf, headOf, mostInZip, sumOf, type Written } from '@/domain/zip-out';

import { database } from './library';
import { addFrom, copyLibrary, countAll, stateOf, whatIsNew } from './merge';
import { bringUp, stepOf, steps } from './steps';

export const canBackUp = true;
/** From 0 to 1. */
export type Tell = (share: number) => void;
export type Found = { about: About; adds: Adds; file: string };

/** So much is in memory at once. */
const piece = 1 << 20;
const work = (name: string) => {
  const folder = new Directory(Paths.cache, name);
  if (folder.exists) folder.delete();
  folder.create({ intermediates: true });
  return folder;
};
const drop = (folder: Directory) => void (folder.exists && folder.delete());
/** SQLite wants a path and no address. */
const pathOf = (file: File) => decodeURIComponent(file.uri.replace(/^file:\/\//, ''));
const noRoom = (bytes: number) => bytes * 1.05 + 20_000_000 > Paths.availableDiskSpace;

// ---- Saving

/** All files that belong to the library. Pages of a PDF are drawn again from it, so their pictures aren't needed. */
async function filesToSave(): Promise<[string, File][]> {
  const found: [string, File][] = [];
  const texts = await (
    await database()
  ).getAllAsync<{ id: string; source: string | null }>(
    'SELECT id, source FROM docs WHERE deleted_at IS NULL',
  );
  for (const { id, source } of texts) {
    const folder = new Directory(Paths.document, 'pages', id);
    if (!folder.exists) continue;
    for (const file of folder.list())
      if (file instanceof File && !(source && /^\d+\.jpg$/.test(file.name)))
        found.push([`pages/${id}/${file.name}`, file]);
  }
  const voices = new Directory(Paths.document, 'own-voices');
  if (voices.exists)
    for (const file of voices.list()) if (file instanceof File) found.push([`own-voices/${file.name}`, file]);
  return found.filter(([name]) => isInside(name));
}

/** Goes through a file in pieces. */
async function eachPiece(from: FileHandle, size: number, what: (bytes: Uint8Array) => Promise<void>) {
  for (let left = size; left > 0;) {
    const bytes = await from.readBytes(Math.min(piece, left));
    if (bytes.length === 0) throw new NotABackup('That backup is broken. Part of it is missing.');
    await what(bytes);
    left -= bytes.length;
  }
}

/** Saves everything in one file, hands it over, and takes it away again. */
async function withBackup<T>(
  build: string,
  tell: Tell,
  isByItself: boolean,
  give: (file: File) => Promise<T>,
): Promise<T> {
  const folder = work(isByItself ? 'backup-auto' : 'backup');
  try {
    const db = await database();
    const copy = new File(folder, inside.library);
    await copyLibrary(db, pathOf(copy));
    const files: [string, File][] = [[inside.library, copy], ...(await filesToSave())];
    const all = files.reduce((sum, [, file]) => sum + (file.size ?? 0), 0);
    if (noRoom(all)) throw new NotABackup('There isn’t enough room on this iPhone to make the backup.');
    if (all > mostInZip.bytes * 0.99 || files.length >= mostInZip.files)
      throw new NotABackup('This library is too large for one file.');

    const target = new File(folder, backupName(new Date(), isByItself));
    target.create();
    const written: Written[] = [];
    const out = target.open(FileMode.ReadWrite);
    let at = 0;
    const add = async (
      name: string,
      size: number,
      put: (write: (bytes: Uint8Array) => Promise<void>) => unknown,
    ) => {
      const file: Written = { name, at, size, sum: 0 };
      const head = headOf(file).length;
      await out.writeBytes(headOf(file));
      await put(async (bytes) => {
        file.sum = sumOf(bytes, file.sum);
        await out.writeBytes(bytes);
        tell(Math.min(1, (at + bytes.length) / Math.max(1, all)));
      });
      // Now its sum is known.
      out.offset = at;
      await out.writeBytes(headOf(file));
      at += head + size;
      out.offset = at;
      written.push(file);
    };
    try {
      let done = 0;
      for (const [name, file] of files) {
        const size = file.size ?? 0;
        const from = file.open(FileMode.ReadOnly);
        try {
          await add(name, size, (write) => eachPiece(from, size, write));
        } finally {
          from.close();
        }
        done += size;
        tell(done / Math.max(1, all));
      }
      const about: About = {
        kind: 'alter-vox-backup',
        at: Date.now(),
        build,
        ...(await countAll(db)),
        sums: Object.fromEntries(written.map(({ name, sum }) => [name, sum])),
      };
      const text = new TextEncoder().encode(JSON.stringify(about));
      await add(inside.about, text.length, (write) => write(text));
      await out.writeBytes(endOf(written, at));
    } finally {
      out.close();
    }
    copy.delete();
    return await give(target);
  } finally {
    drop(folder);
  }
}

/** Opens the share sheet with everything in one file. True when it went somewhere. */
export const saveBackup = (build: string, tell: Tell): Promise<boolean> =>
  withBackup(build, tell, false, async ({ uri }) => {
    const { action } = await Share.share({ url: uri });
    return action === Share.sharedAction;
  });

/** Puts a copy in the folder that was picked, and only then takes the oldest away. */
export const saveToFolder = (build: string, tell: Tell): Promise<void> =>
  withBackup(build, tell, true, async (file) => {
    if (!backupFolder) throw new Error('no folder');
    const size = await backupFolder.put(file.uri, file.name);
    if (size !== file.size) throw new Error('not whole');
    const names = (await backupFolder.list()).map(({ name }) => name);
    if (!names.includes(file.name)) throw new Error('not there');
    // One that stays too long does no harm.
    for (const name of oldCopies(names)) await backupFolder.remove(name).catch(() => undefined);
  });

/** Changes with everything that would be in a backup. */
export const libraryState = async (): Promise<string> => stateOf(await database());

// ---- Bringing back

async function opened<T>(file: string, what: (from: FileHandle, entries: Map<string, Entry>) => Promise<T>) {
  const source = new File(file);
  const from = source.open(FileMode.ReadOnly);
  try {
    const read = (at: number, length: number) => {
      from.offset = at;
      return from.readBytes(length);
    };
    const entries = await entriesIn(read, source.size ?? 0).catch(() => {
      throw new NotABackup('That isn’t a whole backup of Alter Vox.');
    });
    return await what(from, entries);
  } finally {
    from.close();
  }
}

async function startOf(from: FileHandle, { at }: Entry) {
  from.offset = at;
  const head = await from.readBytes(30);
  const view = new DataView(head.buffer, head.byteOffset, head.byteLength);
  from.offset = at + 30 + view.getUint16(26, true) + view.getUint16(28, true);
}

async function aboutIn(from: FileHandle, entries: Map<string, Entry>): Promise<About> {
  const entry = entries.get(inside.about);
  if (!entry || !entries.has(inside.library)) throw new NotABackup('That isn’t a backup of Alter Vox.');
  await startOf(from, entry);
  return readAbout(new TextDecoder().decode(await from.readBytes(entry.size)));
}

/** Takes one file out and looks if it is still the one that went in. */
async function takeOut(
  from: FileHandle,
  entry: Entry,
  sum: number | undefined,
  to: File,
  onPiece: (bytes: number) => void = () => undefined,
) {
  await startOf(from, entry);
  to.create({ intermediates: true, overwrite: true });
  const out = to.open(FileMode.ReadWrite);
  let now = 0;
  try {
    await eachPiece(from, entry.size, async (bytes) => {
      now = sumOf(bytes, now);
      await out.writeBytes(bytes);
      onPiece(bytes.length);
    });
  } finally {
    out.close();
  }
  if (now !== sum) throw new NotABackup('That backup is broken, so nothing was changed.');
}

/** The library of a backup, as a file of its own in the form that this app has. */
async function libraryOf(from: FileHandle, entries: Map<string, Entry>, about: About, folder: Directory) {
  const file = new File(folder, inside.library);
  await takeOut(from, entries.get(inside.library)!, about.sums[inside.library], file);
  const db = await openDatabaseAsync(
    inside.library,
    { useNewConnection: true },
    pathOf(new File(folder.uri)),
  );
  try {
    const check = await db.getFirstAsync<{ quick_check: string }>('PRAGMA quick_check');
    if (check?.quick_check !== 'ok') throw new NotABackup('That backup is broken, so nothing was changed.');
    if ((await stepOf(db)) > steps.length)
      throw new NotABackup('That backup is from a newer Alter Vox. Update the app first.');
    await bringUp(db);
  } finally {
    await db.closeAsync();
  }
  return pathOf(file);
}

/** Looks into a file, and changes nothing. */
export async function openBackup(file: string): Promise<Found> {
  const folder = work('backup-look');
  try {
    return await opened(file, async (from, entries) => {
      const about = await aboutIn(from, entries);
      const path = await libraryOf(from, entries, about, folder);
      const { texts, words, lessons } = await whatIsNew(await database(), path);
      return { about, adds: { texts, words, lessons }, file };
    });
  } finally {
    drop(folder);
  }
}

/** Adds what isn't here. The files come first, so no text is ever there without its pages. */
export async function bringBack({ file }: Found, tell: Tell): Promise<Adds> {
  const folder = work('backup-look');
  const made: Directory[] = [];
  try {
    return await opened(file, async (from, entries) => {
      const about = await aboutIn(from, entries);
      const path = await libraryOf(from, entries, about, folder);
      const db = await database();
      const { ids, ...adds } = await whatIsNew(db, path);
      const coming = [...entries].filter(([name]) => isVoice(name) || ids.includes(textOf(name) ?? ''));
      const all = coming.reduce((sum, [, { size }]) => sum + size, 0);
      if (noRoom(all)) throw new NotABackup('There isn’t enough room on this iPhone for it.');
      let done = 0;
      for (const [name, entry] of coming) {
        const to = new File(Paths.document, name);
        if (isVoice(name) && to.exists) continue;
        const place = to.parentDirectory;
        if (!isVoice(name) && !place.exists) made.push(place);
        await takeOut(from, entry, about.sums[name], to, (bytes) => tell((done += bytes) / Math.max(1, all)));
      }
      await addFrom(db, path);
      return adds;
    });
  } catch (error) {
    made.forEach(drop);
    throw error;
  } finally {
    drop(folder);
  }
}
