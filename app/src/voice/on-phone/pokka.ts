/** Pokka on the iPhone itself. It gives the sound while it makes it, tells when it says each word, and speaks French. */

import { File } from 'expo-file-system';

import { presetOf, readOwnVoice, type OwnVoice, type Range } from '@/domain/own-voice';
import { isMostlyEnglish } from '@/domain/sounds/read-aloud';

import { inTurn } from '../in-turn';
import { PieceReader } from '../pieces';
import { CantSay, type Piece, type VoiceSource } from '../source';
import { engines } from './engine';
import { packFolder } from './packs';
import { ownVoiceOf, presets } from './speakers';

let last = 0;

type Settings = Omit<OwnVoice, 'id'>;
const known = new Map<string, Settings | undefined>();

/** How a voice sounds best, which its file says. Pokka's own twelve say nothing. */
async function settingsOf(voice: string, folder: string): Promise<Settings | undefined> {
  const own = ownVoiceOf(voice);
  if (own) return own;
  const preset = presets[voice];
  if (!preset?.own) return undefined;
  if (!known.has(voice)) {
    const file = new File(`${folder.replace(/\/$/, '')}/voices/presets/${preset.file}.safetensors`);
    known.set(
      voice,
      await file.bytes().then(
        (bytes) => readOwnVoice(bytes, preset.file),
        () => undefined,
      ),
    );
  }
  return known.get(voice);
}

/** The eight numbers of PokkaFinish in modules/pokka/ios/pokka.h. A most of 0 is no most. */
export function finishOf({ lowCut, lowShelf, pauses }: Settings): number[] {
  if (!lowCut && !lowShelf && !pauses) return [];
  const range = ([least, most]: Range = [0, 0]) => [least, most ?? 0];
  return [
    lowCut?.hertz ?? 0,
    lowCut?.order ?? 0,
    lowShelf?.hertz ?? 0,
    lowShelf?.decibels ?? 0,
    ...range(pauses?.comma),
    ...range(pauses?.stop),
  ];
}

async function* saying(
  text: string,
  preset: string,
  folder: string,
  signal: AbortSignal,
  settings: Settings | undefined,
): AsyncGenerator<Piece> {
  const engine = engines.pokka!;
  const id = ++last;
  const stop = () => engine.stop(id);
  signal.addEventListener('abort', stop);
  try {
    engine.start(id, folder, preset, text, settings?.temperature ?? 0, settings ? finishOf(settings) : []);
    const pieces = new PieceReader();
    while (!pieces.isEnded && !signal.aborted) yield* pieces.take(await engine.next(id));
  } finally {
    signal.removeEventListener('abort', stop);
    stop();
  }
}

export const pokka: VoiceSource = {
  say: inTurn(async function* (text, voice, signal) {
    const folder = packFolder('pokka');
    const own = ownVoiceOf(voice);
    const preset = own ? presetOf(own) : presets[voice]?.file;
    if (!engines.pokka || !folder || !preset) throw new Error('Pokka isn’t on this iPhone.');
    // With nothing to say, such as "...", it makes up a sentence.
    if (!/[\p{L}\p{N}]/u.test(text)) return;
    // French has the same letters.
    if (!isMostlyEnglish(text)) throw new CantSay();
    const settings = await settingsOf(voice, folder);
    yield* saying(text, preset, folder, signal, settings);
  }),
  async prepare() {
    const folder = packFolder('pokka');
    if (folder) await engines.pokka?.prepare(folder);
  },
};
