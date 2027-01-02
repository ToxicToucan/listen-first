/** A browser has no files to keep. It shows the page, with a backup that is made up. */

import type { About, Adds } from '@/domain/backup';

export const canBackUp = false;
export type Tell = (share: number) => void;
export type Found = { about: About; adds: Adds; file: string };

export async function saveBackup(_: string, tell: Tell): Promise<boolean> {
  tell(1);
  return true;
}
export const saveToFolder = async (_: string, tell: Tell): Promise<void> => tell(1);
export const libraryState = async (): Promise<string> => '';
export const openBackup = async (file: string): Promise<Found> => ({
  file,
  about: {
    kind: 'alter-vox-backup',
    at: Date.UTC(2027, 0, 2, 18),
    build: '1',
    texts: 34,
    words: 120,
    marks: 12,
    lessons: 9,
    sums: {},
  },
  adds: { texts: 30, words: 118, lessons: 9 },
});
export const bringBack = async ({ adds }: Found): Promise<Adds> => adds;
