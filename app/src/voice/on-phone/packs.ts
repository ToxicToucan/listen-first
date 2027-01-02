/** Fetches the files of a voice once, checks them, and gets them ready for this iPhone. */

import { Directory, File, Paths } from 'expo-file-system';

import { Listeners } from '@/domain/listeners';

import type { OwnVoice } from '@/domain/own-voice';

import { engines } from './engine';
import kokoroFiles from './kokoro-files.json';
import pokkaFiles from './pokka-files.json';
import type { PackState } from './pack-state';
import { dropVoice, placeVoices } from './own';
import { presets, speakers, type PackId } from './speakers';
import { openAsset } from './words';

const packs = {
  kokoro: kokoroFiles,
  pokka: pokkaFiles,
  // One ZIP file, which the module unpacks.
  phonon: {
    url: 'https://github.com/gradium-ai/xn-ptts/releases/download/v0.10.2/phonon-31m-en-coreml.zip',
    bytes: 95743095,
    sha256: '4019f3cda8e9922872243e5fdbcf33b359ff47f09b66050d7715f993450a4d14',
  },
};
export const megabytesOf = (id: PackId) => Math.round(packs[id].bytes / 1_000_000);

// The cache stays out of iCloud backups. iOS may empty it when the phone is nearly full.
const home = () => new Directory(Paths.cache, 'voices');
const place = (id: PackId) => new Directory(home(), `${id}-${packs[id].sha256.slice(0, 8)}`);

const listeners = new Listeners();
export const onPacks = listeners.add;
const states: Partial<Record<PackId, PackState>> = {};
/** Kokoro and Phonon look for themselves, because they make files of their own. */
const isThere = (id: PackId) =>
  id === 'pokka'
    ? pokkaFiles.files.every(({ path, bytes }) => {
        const file = new File(place(id), path);
        return file.exists && file.size === bytes;
      })
    : engines[id]!.isInstalled(place(id).uri);
/** Pokka's voices that come with the app. A newer app can have more of them, or a better one. */
const ownFiles = Object.values(presets).flatMap(({ file, own }) =>
  own ? [{ path: `voices/presets/${file}.safetensors`, own }] : [],
);
async function placeOwnFiles(): Promise<boolean> {
  let isNew = false;
  for (const { path, own } of ownFiles) {
    const file = new File(place('pokka'), path);
    const asset = await openAsset(own);
    if (file.exists && file.size === asset.size) continue;
    if (file.exists) file.delete();
    await asset.copy(file);
    isNew = true;
  }
  return isNew;
}
export const packState = (id: PackId): PackState =>
  (states[id] ??= !engines[id] ? { kind: 'none' } : { kind: isThere(id) ? 'ready' : 'absent' });
function set(id: PackId, next: PackState) {
  states[id] = next;
  listeners.tell();
}
export const packFolder = (id: PackId): string | null =>
  packState(id).kind === 'ready' ? place(id).uri : null;

const over: Partial<Record<PackId, AbortController>> = {};
export const stopPack = (id: PackId) => over[id]?.abort();

type Wanted = { url: string; bytes: number; sha256: string };
async function fetchOnce(
  { url, bytes, sha256 }: Wanted,
  part: File,
  signal: AbortSignal,
  show: (now: number) => void,
) {
  if (part.exists) part.delete();
  await File.downloadFileAsync(url, part, {
    signal,
    onProgress: ({ bytesWritten }) => show(Math.min(bytes, bytesWritten)),
  });
  if (signal.aborted) throw new Error('stopped');
  if ((await part.digest('SHA-256')).toLowerCase() !== sha256) throw new Error('A file didn’t arrive whole.');
}

/** Waits before another try, in milliseconds. A phone that goes from Wi-Fi to the street or is locked for a
 * moment loses the connection, and nobody should have to tap again for that. */
const tries = [1000, 3000, 8000, 15_000];
async function fetchFile(wanted: Wanted, part: File, signal: AbortSignal, show: (now: number) => void) {
  for (let at = 0; ; at++) {
    try {
      return await fetchOnce(wanted, part, signal, show);
    } catch (error) {
      if (signal.aborted || at >= tries.length) throw error;
      await new Promise((resolve) => setTimeout(resolve, tries[at]));
      if (signal.aborted) throw error;
    }
  }
}

/** True once it can talk. What arrived of Kokoro and Pokka before the connection broke is kept. */
export async function getPack(id: PackId): Promise<boolean> {
  const { kind } = packState(id);
  if (kind === 'none' || kind === 'loading' || kind === 'preparing') return false;
  if (kind === 'ready') return true;
  const { signal } = (over[id] = new AbortController());
  set(id, { kind: 'loading', done: 0 });
  let shown = 0;
  const show = (bytes: number) => {
    const done = bytes / packs[id].bytes;
    // A file that starts again goes back a little.
    if (Math.abs(done - shown) < 0.01 || signal.aborted) return;
    shown = done;
    set(id, { kind: 'loading', done });
  };
  // It has another name until it is whole, so half a file is never used.
  const part = () => new File(home(), `${id}.part`);
  try {
    home().create({ intermediates: true, idempotent: true });
    if (id === 'phonon') {
      await fetchFile(packs.phonon, part(), signal, show);
      set(id, { kind: 'preparing' });
      const names = speakers.filter(({ from }) => from === id).map(({ name }) => name);
      await engines.phonon!.install(part().uri, place(id).uri, names);
    } else {
      let done = 0;
      for (const { path, bytes, sha256 } of packs[id].files) {
        const own = new File(place(id), path);
        if (!own.exists || own.size !== bytes) {
          const arrived = part();
          await fetchFile({ url: packs[id].url + path, bytes, sha256 }, arrived, signal, (now) =>
            show(done + now),
          );
          own.parentDirectory.create({ intermediates: true, idempotent: true });
          if (own.exists) own.delete();
          await arrived.move(own);
        }
        done += bytes;
        show(done);
      }
      set(id, { kind: 'preparing' });
      if (id === 'pokka') await placeOwnFiles();
      await engines[id]!.prepare(place(id).uri);
    }
    set(id, { kind: 'ready' });
    return true;
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    set(id, signal.aborted ? { kind: 'absent' } : { kind: 'failed', reason });
    return false;
  }
}

/** Puts the voices that aren't in Pokka's download beside it, once it is there. */
export async function placeOwnVoices(voices: OwnVoice[]): Promise<void> {
  if (packState('pokka').kind !== 'ready') return;
  const isNew = [await placeOwnFiles(), await placeVoices(voices, place('pokka'))];
  if (isNew.some(Boolean)) await engines.pokka?.rest();
}
export const dropOwnVoice = (voice: OwnVoice) => dropVoice(voice, place('pokka'));

export function removePack(id: PackId): void {
  void engines[id]?.rest();
  if (place(id).exists) place(id).delete();
  set(id, { kind: 'absent' });
}
