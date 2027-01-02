/** Files that another app handed over, or that were picked. iOS gives the app a copy of its own, and never takes it away. */

import { Directory, File, Paths } from 'expo-file-system';

/** False when it was dropped already. iOS names the file again when the app starts itself anew. */
export const isHanded = (file: string): boolean => new File(file).exists;

/** Takes the copy away. A file that isn't such a copy stays. */
export function dropHanded(file: string): void {
  const copy = new File(file);
  const plain = (uri: string) => decodeURIComponent(uri).replace('/private/var/', '/var/');
  const homes = [Paths.cache, new Directory(Paths.document, 'Inbox')];
  const isCopy = homes.some(({ uri }) => plain(copy.uri).startsWith(`${plain(uri).replace(/\/$/, '')}/`));
  try {
    if (isCopy && copy.exists) copy.delete();
  } catch {
    // It only takes room, and iOS can clear the cache itself.
  }
}
