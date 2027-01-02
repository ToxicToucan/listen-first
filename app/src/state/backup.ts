/** Saving everything to a file and bringing it back, and when that was done last. */

import { reloadAppAsync } from 'expo';
import Constants from 'expo-constants';

import { isSameDay, listOf, NotABackup } from '@/domain/backup';
import { backupFolder } from '@/files/backup-folder';
import { dropHanded } from '@/files/handed';
import { bringBack, libraryState, openBackup, saveBackup, saveToFolder, type Found } from '@/storage/backup';
import { library } from '@/storage/library';

import { keepSetting } from './keep';
import { store } from './store';

export type Backups = {
  /** When the last one was saved. Undefined until it is known. */
  last?: number | null;
  /** The folder that gets a copy by itself, or null without one. Undefined until it is known. */
  folder?: { isOpen: boolean; name: string } | null;
  /** When it got the last one. */
  lastAuto: number | null;
  /** The last try didn't get there. */
  hasFailed: boolean;
  /** What is going on, and how much of it is done, from 0 to 1. */
  doing: 'saving' | 'copying' | 'opening' | 'bringing' | null;
  share: number;
  /** A file that was opened and waits for a yes. */
  found: Found | null;
  /** What went wrong, or what is done. */
  said: string | null;
};
export const backups = store<Backups>({
  lastAuto: null,
  hasFailed: false,
  doing: null,
  share: 0,
  found: null,
  said: null,
});

type Auto = { at: number; state: string; hasFailed: boolean };
async function readAuto(): Promise<Partial<Auto>> {
  const { backedUp, autoBackup } = await library.settings();
  const auto = JSON.parse(autoBackup ?? '{}') as Partial<Auto>;
  backups.set({
    last: Number(backedUp) || null,
    lastAuto: auto.at || null,
    hasFailed: !!auto.hasFailed,
    folder: (await backupFolder?.look()) ?? null,
  });
  return auto;
}
export const readLastBackup = () => readAuto().then(undefined, () => undefined);

const buildNow = () => Constants.expoConfig?.ios?.buildNumber ?? '';

/** One at a time, and what goes wrong is said on the page. */
async function doing(what: Backups['doing'], go: () => Promise<Partial<Backups>>, wrong: string) {
  if (backups.get().doing) return;
  backups.set({ doing: what, share: 0, said: null });
  const change = await go().catch((error: unknown) => ({
    said: error instanceof NotABackup ? error.message : wrong,
  }));
  backups.set({ doing: null, ...change });
}
const onShare = (share: number) => {
  // A whole percent is enough to look at.
  if (Math.floor(share * 100) !== Math.floor(backups.get().share * 100)) backups.set({ share });
};

export const save = () =>
  doing(
    'saving',
    async () => {
      const isSaved = await saveBackup(buildNow(), onShare);
      if (!isSaved) return { said: 'It wasn’t saved, because no place was picked.' };
      const last = Date.now();
      await keepSetting('backedUp', String(last));
      return { last, said: 'Saved. Keep that file somewhere outside this app.' };
    },
    'The backup couldn’t be made. Nothing was changed.',
  );

// ---- By itself

/** Someone picks the folder, and it gets its first copy at once, so they see that it works. */
export async function pickFolder(): Promise<void> {
  const answer = await backupFolder?.pick().catch(() => 'blocked' as const);
  if (answer === 'blocked')
    backups.set({
      said: 'iOS doesn’t give this copy of the app that folder. Save a backup by hand now and then instead.',
    });
  if (answer !== 'picked') return;
  await readLastBackup();
  await copyNow();
}
export async function forgetFolder(): Promise<void> {
  await backupFolder?.forget().catch(() => undefined);
  await library.dropSetting('autoBackup').catch(() => undefined);
  await readLastBackup();
}

export const copyNow = () =>
  doing(
    'copying',
    async () => {
      const auto = await readAuto();
      try {
        // Asked before, so a change while it is made counts for the next one.
        const state = await libraryState();
        await saveToFolder(buildNow(), onShare);
        const at = Date.now();
        await keepSetting('autoBackup', JSON.stringify({ at, state, hasFailed: false }));
        return { lastAuto: at, hasFailed: false };
      } catch (error) {
        await keepSetting('autoBackup', JSON.stringify({ ...auto, hasFailed: true }));
        backups.set({ hasFailed: true });
        throw error;
      }
    },
    'The copy didn’t get to the folder. It is tried again the next time the app opens.',
  );

/** One copy a day, when something changed. `isBusy` says that something is read aloud, and then it waits. */
export async function copyByItself(isBusy: () => boolean): Promise<void> {
  if (!backupFolder || isBusy() || backups.get().doing) return;
  try {
    const { at = 0, state } = await readAuto();
    if (!backups.get().folder || isSameDay(at, Date.now()) || state === (await libraryState())) return;
  } catch {
    return;
  }
  const { said } = backups.get();
  await copyNow();
  // Nobody asked for this one, so only the page with the folder says how it went.
  backups.set({ said });
}

// ---- Bringing back

/** Looks into a file that was picked or shared. Nothing comes back before a yes. */
export const look = (file: string) =>
  doing(
    'opening',
    async () => {
      forget();
      try {
        return { found: await openBackup(file) };
      } catch (error) {
        dropHanded(file);
        throw error;
      }
    },
    'That backup didn’t open. Nothing was changed.',
  );
export function forget() {
  const { found } = backups.get();
  if (found) dropHanded(found.file);
  backups.set({ found: null, said: null });
}

/** Brings it back and starts the app again, so every page reads what is there now. */
export const bring = (found: Found) =>
  doing(
    'bringing',
    async () => {
      const added = listOf(await bringBack(found, onShare));
      await library.setSetting('restored', added ? `Brought back: ${added}.` : 'Your backup is back.');
      dropHanded(found.file);
      await reloadAppAsync('backup');
      return { found: null };
    },
    'It couldn’t be brought back. Nothing was changed.',
  );
