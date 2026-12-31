/** Keeps a copy of a file, because iOS takes the original away. */
import { Directory, File } from 'expo-file-system';

export function keepFile(file: string, folder: string, name: string): string {
  const place = new Directory(folder);
  if (!place.exists) place.create({ intermediates: true });
  const copy = new File(place, name);
  if (!copy.exists) new File(file).copySync(copy);
  return copy.uri;
}
export const keptFile = (folder: string, name: string): string => new File(new Directory(folder), name).uri;

/** What a text came from, so a better way to read it later still has it. */
export function keepText(text: string, folder: string, name: string): void {
  const place = new Directory(folder);
  if (!place.exists) place.create({ intermediates: true });
  const file = new File(place, name);
  if (file.exists) return;
  file.create();
  file.write(text);
}
