/** Fetches a file from the PC at home, or from a link, to this phone. */

import { Directory, File, Paths } from 'expo-file-system';

export async function fetchFile(url: string, headers: Record<string, string>, name: string): Promise<string> {
  const folder = new Directory(Paths.cache, 'from-pc');
  if (!folder.exists) folder.create({ intermediates: true });
  const file = new File(folder, name);
  if (file.exists) file.delete();
  return (await File.downloadFileAsync(url, file, { headers })).uri;
}
export function dropFetched(file: string): void {
  const kept = new File(file);
  if (kept.exists) kept.delete();
}
