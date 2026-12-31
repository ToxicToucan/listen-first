/** Where the pictures of pages are kept. */

import { Directory, Paths } from 'expo-file-system';

const home = () => new Directory(Paths.document, 'pages');
export const folderOf = (doc: string): string => new Directory(home(), doc).uri;
export const pictureOf = (image: string): string => `${home().uri.replace(/\/$/, '')}/${image}`;

export function dropFolder(doc: string): void {
  const folder = new Directory(home(), doc);
  if (folder.exists) folder.delete();
}
