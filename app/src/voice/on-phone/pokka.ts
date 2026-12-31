/** Pokka on the iPhone itself. It gives the sound while it makes it, tells when it says each word, and speaks French. */

import { isMostlyEnglish } from '@/domain/sounds/read-aloud';

import { inTurn } from '../in-turn';
import { PieceReader } from '../pieces';
import { CantSay, type VoiceSource } from '../source';
import { engines } from './engine';
import { packFolder } from './packs';
import { presets } from './speakers';

let last = 0;

export const pokka: VoiceSource = {
  say: inTurn(async function* (text, voice, signal) {
    const folder = packFolder('pokka');
    const engine = engines.pokka;
    const preset = presets[voice];
    if (!engine || !folder || !preset) throw new Error('Pokka isn’t on this iPhone.');
    // French has the same letters.
    if (!isMostlyEnglish(text)) throw new CantSay();
    const id = ++last;
    const stop = () => engine.stop(id);
    signal.addEventListener('abort', stop);
    try {
      engine.start(id, folder, preset.file, text);
      const pieces = new PieceReader();
      while (!pieces.isEnded && !signal.aborted) yield* pieces.take(await engine.next(id));
    } finally {
      signal.removeEventListener('abort', stop);
      stop();
    }
  }),
  async prepare() {
    const folder = packFolder('pokka');
    if (folder) await engines.pokka?.prepare(folder);
  },
};
