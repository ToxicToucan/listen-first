/** Writes a picture from the clipboard to a file. */
import { Directory, File, Paths } from 'expo-file-system';

export function writePicture(data: string): string {
  const folder = new Directory(Paths.cache, 'pasted');
  if (!folder.exists) folder.create({ intermediates: true });
  const file = new File(folder, `${Date.now()}.jpg`);
  file.create();
  file.write(data.replace(/^data:[^,]*,/, ''), { encoding: 'base64' });
  return file.uri;
}
