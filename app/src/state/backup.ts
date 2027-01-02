/** Saving everything to a file and bringing it back, and when that was done last. */

import { reloadAppAsync } from 'expo';
import Constants from 'expo-constants';

import { listOf, NotABackup } from '@/domain/backup';
import { dropHanded } from '@/files/handed';
import { bringBack, openBackup, saveBackup, type Found } from '@/storage/backup';
import { library } from '@/storage/library';

import { store } from './store';

export type Backups = {
  /** When the last one was saved. Undefined until it is known. */
  last?: number | null;
  /** What is going on, and how much of it is done, from 0 to 1. */
  doing: 'saving' | 'opening' | 'bringing' | null;
  share: number;
  /** A file that was opened and waits for a yes. */
  found: Found | null;
  /** What went wrong, or what is done. */
  said: string | null;
};
export const backups = store<Backups>({ doing: null, share: 0, found: null, said: null });

export const readLastBackup = () =>
  library.settings().then(
    ({ backedUp }) => backups.set({ last: Number(backedUp) || null }),
    () => undefined,
  );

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
      const isSaved = await saveBackup(Constants.expoConfig?.ios?.buildNumber ?? '', onShare);
      if (!isSaved) return { said: 'It wasn’t saved, because no place was picked.' };
      const last = Date.now();
      await library.setSetting('backedUp', String(last));
      return { last, said: 'Saved. Keep that file somewhere outside this app.' };
    },
    'The backup couldn’t be made. Nothing was changed.',
  );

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
