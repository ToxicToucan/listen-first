/** Fetches Kokoro's files once, checks them, and gets them ready for this iPhone. */

import { Directory, File, Paths } from 'expo-file-system';

import { Listeners } from '@/domain/listeners';

import { engine } from './engine';
import pack from './files.json';

export type KokoroState =
  /** This iPhone can't run it. */
  | { kind: 'none' }
  | { kind: 'absent' }
  | { kind: 'loading'; done: number }
  | { kind: 'preparing' }
  | { kind: 'ready' }
  | { kind: 'failed'; reason: string };

export const megabytes = Math.round(pack.bytes / 1_000_000);

// The cache stays out of iCloud backups. iOS may empty it when the phone is nearly full.
const home = () => new Directory(Paths.cache, 'voices');
const place = () => new Directory(home(), `kokoro-${pack.sha256.slice(0, 8)}`);

const listeners = new Listeners();
export const onKokoro = listeners.add;
let state: KokoroState | null = null;
export const kokoroState = (): KokoroState =>
  (state ??= !engine ? { kind: 'none' } : { kind: engine.isInstalled(place().uri) ? 'ready' : 'absent' });
function set(next: KokoroState) {
  state = next;
  listeners.tell();
}
export const kokoroFolder = (): string | null => (kokoroState().kind === 'ready' ? place().uri : null);

let over: AbortController | null = null;
export const stopKokoro = () => over?.abort();

/** True once it can talk. What arrived before the connection broke is kept. */
export async function getKokoro(): Promise<boolean> {
  const { kind } = kokoroState();
  if (!engine || kind === 'loading' || kind === 'preparing') return false;
  if (kind === 'ready') return true;
  const mine = (over = new AbortController());
  set({ kind: 'loading', done: 0 });
  let done = 0;
  let shown = 0;
  const show = (bytes: number) => {
    if (bytes / pack.bytes - shown < 0.01 || mine.signal.aborted) return;
    shown = bytes / pack.bytes;
    set({ kind: 'loading', done: shown });
  };
  try {
    home().create({ intermediates: true, idempotent: true });
    for (const { path, bytes, sha256 } of pack.files) {
      const own = new File(place(), path);
      if (!own.exists || own.size !== bytes) {
        // It has another name until it is whole, so half a file is never used.
        const part = new File(home(), 'kokoro.part');
        if (part.exists) part.delete();
        await File.downloadFileAsync(pack.url + path, part, {
          signal: mine.signal,
          onProgress: ({ bytesWritten }) => show(done + Math.min(bytes, bytesWritten)),
        });
        if (mine.signal.aborted) throw new Error('stopped');
        if ((await part.digest('SHA-256')).toLowerCase() !== sha256)
          throw new Error('A file didn’t arrive whole.');
        own.parentDirectory.create({ intermediates: true, idempotent: true });
        if (own.exists) own.delete();
        await part.move(own);
      }
      done += bytes;
      show(done);
    }
    set({ kind: 'preparing' });
    await engine.prepare(place().uri);
    set({ kind: 'ready' });
    return true;
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    set(mine.signal.aborted ? { kind: 'absent' } : { kind: 'failed', reason });
    return false;
  }
}

export function removeKokoro(): void {
  void engine?.rest();
  if (place().exists) place().delete();
  set({ kind: 'absent' });
}
