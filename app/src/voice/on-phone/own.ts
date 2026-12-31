/** Voices from files of the player's own. They are kept beside the library, not with the downloads, and the app sends them nowhere. */

import { Directory, File, Paths } from 'expo-file-system';

import { NotAVoice, mostBytes, presetOf, type OwnVoice } from '@/domain/own-voice';

const home = () => new Directory(Paths.document, 'own-voices');
const fileOf = (id: string) => new File(home(), `${id}.safetensors`);

/** Reads a file that was picked. A large one isn't read at all. */
export async function openVoiceFile(uri: string): Promise<Uint8Array> {
  const file = new File(uri);
  if ((file.size ?? 0) > mostBytes) throw new NotAVoice('That file is too large for a voice.');
  return file.bytes();
}

export function keepVoice(id: string, bytes: Uint8Array): void {
  home().create({ intermediates: true, idempotent: true });
  fileOf(id).write(bytes);
}

/** Gives back what it was, so that it can be undone. */
export async function dropVoice(voice: OwnVoice, pokka: Directory | null): Promise<Uint8Array | null> {
  const file = fileOf(voice.id);
  const bytes = file.exists ? await file.bytes() : null;
  if (file.exists) file.delete();
  const placed = pokka && new File(pokka, `voices/presets/${presetOf(voice)}.safetensors`);
  if (placed?.exists) placed.delete();
  return bytes;
}

/** Puts them where Pokka looks for its voices. True when one is new there, because Pokka reads them only as it opens. */
export async function placeVoices(voices: OwnVoice[], pokka: Directory): Promise<boolean> {
  let isNew = false;
  for (const voice of voices) {
    const placed = new File(pokka, `voices/presets/${presetOf(voice)}.safetensors`);
    if (placed.exists || !fileOf(voice.id).exists) continue;
    await fileOf(voice.id).copy(placed);
    isNew = true;
  }
  return isNew;
}
