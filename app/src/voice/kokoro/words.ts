/** Opens the word list and the speakers, and turns a text into what Kokoro takes. */

import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';

import { britishDictionary } from '@/domain/sounds/british';
import { letterSounds, unpackNumbers } from '@/domain/sounds/letter-sounds';
import { readAloud, type Dictionary } from '@/domain/sounds/read-aloud';
import { toVoicePieces, type VoicePiece } from '@/domain/sounds/voice-sounds';

import { speakers } from './speakers';

/** A speaker has a style for each length of text, up to 510 sounds. */
const styleSize = 256;
const styleRows = 510;

async function openAsset(asset: number): Promise<File> {
  const { localUri, uri } = await Asset.fromModule(asset).downloadAsync();
  return new File(localUri ?? uri);
}

let dictionary: Promise<Dictionary> | null = null;
/** The word list is read once and kept. */
export const openWords = (): Promise<Dictionary> =>
  (dictionary ??= (async () => {
    const [words, letters] = await Promise.all([
      openAsset(require('../../../assets/voices/words.txt')).then((file) => file.text()),
      openAsset(require('../../../assets/voices/letters.bin')).then((file) => file.bytes()),
    ]);
    const guess = letterSounds(letters);
    // Guessing takes a moment, and a name comes back in many lines.
    const guessed = new Map<string, string[]>();
    return {
      find: (word: string) => {
        const at = words.indexOf(`\n${word} `);
        return at < 0 ? null : words.slice(at + word.length + 2, words.indexOf('\n', at + 1)).split(' ');
      },
      guess: (word: string) => {
        const sounds = guessed.get(word) ?? guess(word);
        guessed.set(word, sounds);
        return sounds;
      },
    };
  })().catch((error) => {
    dictionary = null;
    throw error;
  }));

const styles = new Map<string, Promise<Float32Array>>();
function openStyle(id: string): Promise<Float32Array> {
  const known = styles.get(id);
  if (known) return known;
  const speaker = speakers.find((one) => one.id === id) ?? speakers[0];
  const style = openAsset(speaker.file)
    .then((file) => file.bytes())
    .then((bytes) => unpackNumbers(bytes, [styleRows * styleSize], Int16Array)[0]);
  styles.set(id, style);
  style.catch(() => styles.delete(id));
  return style;
}

export async function toPieces(words: string[], id: string): Promise<(VoicePiece & { style: number[] })[]> {
  const [list, style] = await Promise.all([openWords(), openStyle(id)]);
  const isBritish = speakers.find((one) => one.id === id)?.isBritish ?? true;
  const sounds = readAloud(words, isBritish ? britishDictionary(list) : list);
  return toVoicePieces(sounds, isBritish ? 'british' : 'kokoro').map((piece) => {
    const row = Math.min(piece.numbers.length, styleRows - 1) * styleSize;
    return { ...piece, style: [...style.subarray(row, row + styleSize)] };
  });
}
