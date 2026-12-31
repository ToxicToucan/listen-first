/** Kokoro on the iPhone itself: no PC, no internet, and it tells how long it says each sound. */

import { isMostlyEnglish } from '@/domain/sounds/read-aloud';
import { wordTimes } from '@/domain/sounds/voice-sounds';

import { inTurn } from '../in-turn';
import { bytesPerSecond } from '../player.types';
import { CantSay, type VoiceSource, type WordTime } from '../source';
import { engines } from './engine';
import { packFolder } from './packs';
import { openWords, toPieces } from './words';

/** The answer of the module: a count, that many numbers, and the sound. */
function unpack(answer: Uint8Array): { steps: number[]; sound: Uint8Array } {
  const view = new DataView(answer.buffer, answer.byteOffset, answer.byteLength);
  const count = view.getUint32(0, true);
  const steps = Array.from({ length: count }, (_, at) => view.getInt32(4 + at * 4, true));
  return { steps, sound: answer.slice(4 + count * 4) };
}

export const kokoro: VoiceSource = {
  say: inTurn(async function* (text, voice, signal) {
    const folder = packFolder('kokoro');
    const engine = engines.kokoro;
    if (!engine || !folder) throw new Error('Kokoro isn’t on this iPhone.');
    if (!isMostlyEnglish(text)) throw new CantSay();
    const words = [...text.matchAll(/\S+/g)].map(({ index, 0: word }) => ({
      word,
      start: index,
      end: index + word.length,
    }));
    let done = 0;
    for (const piece of await toPieces(
      words.map(({ word }) => word),
      voice,
    )) {
      if (signal.aborted) return;
      const { steps, sound } = unpack(await engine.say(folder, piece.numbers, piece.style));
      const times = wordTimes(piece, steps).map(({ word, from, to }): WordTime => [
        words[word].start,
        words[word].end,
        done + from,
        done + to,
      ]);
      yield { words: times };
      yield { sound };
      done += sound.length / bytesPerSecond;
    }
  }),
  async prepare() {
    const folder = packFolder('kokoro');
    if (folder) await Promise.all([openWords(), engines.kokoro?.warm(folder)]);
  },
};
