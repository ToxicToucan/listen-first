/** Sends text to another app. It only ever happens on a tap, because the text leaves the phone. */

import { Directory, File, Paths } from 'expo-file-system';
import { Linking, Share } from 'react-native';

/** A longer link is cut or refused by some apps. */
const longestLink = 3000;

export async function sendToGoogle(text: string, from: string, to: string): Promise<void> {
  const asked = `sl=${from}&tl=${to}&text=${encodeURIComponent(text.slice(0, longestLink))}`;
  // Without Google's app its page opens.
  await Linking.openURL(`googletranslate://?${asked}`).catch(() =>
    Linking.openURL(`https://translate.google.com/?${asked}&op=translate`),
  );
}

export const sendToChatGpt = (text: string): Promise<unknown> =>
  Linking.openURL(`https://chatgpt.com/?q=${encodeURIComponent(text.slice(0, longestLink))}`);

export const sendAnywhere = (text: string): Promise<unknown> => Share.share({ message: text });

export async function shareFile(name: string, text: string): Promise<void> {
  const folder = new Directory(Paths.cache, 'sent');
  if (!folder.exists) folder.create({ intermediates: true });
  const file = new File(folder, name);
  if (file.exists) file.delete();
  file.create();
  file.write(text);
  await Share.share({ url: file.uri });
}
