/** Fetches the files of a voice once, checks them, and gets them ready for this iPhone. */

import { Directory, File, Paths } from 'expo-file-system';

import { Listeners } from '@/domain/listeners';

import { engines } from './engine';
import kokoroFiles from './kokoro-files.json';
import type { PackState } from './pack-state';
import { speakers, type PackId } from './speakers';

const packs = {
  kokoro: kokoroFiles,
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
export const packState = (id: PackId): PackState =>
  (states[id] ??= !engines[id]
    ? { kind: 'none' }
    : { kind: engines[id].isInstalled(place(id).uri) ? 'ready' : 'absent' });
function set(id: PackId, next: PackState) {
  states[id] = next;
  listeners.tell();
}
export const packFolder = (id: PackId): string | null =>
  packState(id).kind === 'ready' ? place(id).uri : null;

const over: Partial<Record<PackId, AbortController>> = {};
export const stopPack = (id: PackId) => over[id]?.abort();

type Wanted = { url: string; bytes: number; sha256: string };
async function fetchFile(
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

/** True once it can talk. What arrived of Kokoro before the connection broke is kept. */
export async function getPack(id: PackId): Promise<boolean> {
  const { kind } = packState(id);
  if (kind === 'none' || kind === 'loading' || kind === 'preparing') return false;
  if (kind === 'ready') return true;
  const { signal } = (over[id] = new AbortController());
  set(id, { kind: 'loading', done: 0 });
  let shown = 0;
  const show = (bytes: number) => {
    const done = bytes / packs[id].bytes;
    if (done - shown < 0.01 || signal.aborted) return;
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
      for (const { path, bytes, sha256 } of packs.kokoro.files) {
        const own = new File(place(id), path);
        if (!own.exists || own.size !== bytes) {
          const arrived = part();
          await fetchFile({ url: packs.kokoro.url + path, bytes, sha256 }, arrived, signal, (now) =>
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
      await engines.kokoro!.prepare(place(id).uri);
    }
    set(id, { kind: 'ready' });
    return true;
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    set(id, signal.aborted ? { kind: 'absent' } : { kind: 'failed', reason });
    return false;
  }
}

export function removePack(id: PackId): void {
  void engines[id]?.rest();
  if (place(id).exists) place(id).delete();
  set(id, { kind: 'absent' });
}
