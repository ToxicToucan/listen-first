/** Phonon on the iPhone itself. It is very quick and doesn't tell when it says a word, so that is found afterwards. */

import { britishDictionary } from '@/domain/sounds/british';
import { isMostlyEnglish, readAloud } from '@/domain/sounds/read-aloud';
import { expectedOf, placeWords } from '@/domain/sounds/word-light';

import { inTurn } from '../in-turn';
import { CantSay, type VoiceSource, type WordTime } from '../source';
import { engines } from './engine';
import { packFolder } from './packs';
import { speakerOf } from './speakers';
import { openWords } from './words';

/** From numbers between -1 and 1 to the two bytes a sample that the player takes. */
function toSamples(sound: Uint8Array): Int16Array {
  const view = new DataView(sound.buffer, sound.byteOffset, sound.byteLength);
  const samples = new Int16Array(sound.byteLength >> 2);
  for (let at = 0; at < samples.length; at++)
    samples[at] = Math.max(-1, Math.min(1, view.getFloat32(at * 4, true))) * 32_767;
  return samples;
}

export const phonon: VoiceSource = {
  say: inTurn(async function* (text, voice, signal) {
    const folder = packFolder('phonon');
    const engine = engines.phonon;
    if (!engine || !folder) throw new Error('Phonon isn’t on this iPhone.');
    if (!isMostlyEnglish(text)) throw new CantSay();
    const speaker = speakerOf(voice);
    const [list, made] = await Promise.all([openWords(), engine.speak(folder, speaker?.name ?? voice, text)]);
    if (!made || signal.aborted) return;
    const sound = toSamples(made);
    const words = [...text.matchAll(/\S+/g)];
    const sounds = readAloud(
      words.map(([word]) => word),
      speaker?.accent === 'British' ? britishDictionary(list) : list,
    );
    const times = placeWords(expectedOf(words.length, sounds), sound);
    yield {
      words: words.map(({ index, 0: word }, at): WordTime => [
        index,
        index + word.length,
        times[at].from,
        times[at].to,
      ]),
    };
    yield { sound: new Uint8Array(sound.buffer) };
  }),
  async prepare() {
    await openWords();
  },
};
