/** Where the pictures of pages are kept. */

import { Directory, File, Paths } from 'expo-file-system';

const home = () => new Directory(Paths.document, 'pages');
export const folderOf = (doc: string): string => new Directory(home(), doc).uri;
export const pictureOf = (image: string): string => `${home().uri.replace(/\/$/, '')}/${image}`;

export function dropFolder(doc: string): void {
  const folder = new Directory(home(), doc);
  if (folder.exists) folder.delete();
}

/** The pictures of a PDF's pages. The PDF itself stays. */
export function dropPictures(doc: string): void {
  const folder = new Directory(home(), doc);
  if (!folder.exists) return;
  for (const file of folder.list()) if (file instanceof File && /^\d+\.jpg$/.test(file.name)) file.delete();
}
export const hasPicture = (image: string): boolean => new File(pictureOf(image)).exists;
