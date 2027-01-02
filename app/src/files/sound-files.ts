/** Recordings on the iPhone, through modules/own-audio. */

import { requireOptionalNativeModule, type NativeModule } from 'expo';
import { Directory, File } from 'expo-file-system';

import type { HeardWord } from '@/domain/heard';

import { madeUpWords } from './made-up-words';
import { pictureOf } from './pictures';
import type { HearingState, SoundFiles } from './sound-files.types';

declare class OwnAudio extends NativeModule<{ onPart: (event: { share: number }) => void }> {
  keep(file: string, to: string): Promise<number>;
  read(file: string, from: number, to: number): Promise<Uint8Array>;
  hearing(language: string): Promise<HearingState>;
  hear(file: string, language: string): Promise<HeardWord[]>;
  stop(): void;
  record(to: string): Promise<boolean>;
  endRecord(): Promise<void>;
}
const native = requireOptionalNativeModule<OwnAudio>('OwnAudio');
const placeOf = (name: string) => pictureOf(name);
const locales = { fr: 'fr-FR', en: 'en-US' };
/** A simulator has no recognizer. */
const isMadeUp = process.env.EXPO_PUBLIC_MADE_UP === 'yes';

async function telling<T>(onPart: (share: number) => void, work: (from: OwnAudio) => Promise<T>): Promise<T> {
  if (!native) throw new Error('no recordings');
  const listening = native.addListener('onPart', ({ share }) => onPart(share));
  try {
    return await work(native);
  } finally {
    listening.remove();
  }
}

function placeFor(name: string): File {
  const file = new File(placeOf(name));
  const folder: Directory = file.parentDirectory;
  if (!folder.exists) folder.create({ intermediates: true });
  return file;
}

export const soundFiles: SoundFiles = {
  keep(file, name, onPart) {
    const to = placeFor(name);
    return telling(onPart, (own) => own.keep(file, to.uri));
  },
  drop(name) {
    const file = new File(placeOf(name));
    if (file.exists) file.delete();
  },
  async read(name, from, to) {
    if (!native) throw new Error('no recordings');
    return native.read(placeOf(name), from, to);
  },
  async hearing(language) {
    if (isMadeUp) return 'ready';
    return native ? native.hearing(locales[language]) : 'never';
  },
  hear: (name, language, onPart) =>
    isMadeUp
      ? Promise.resolve(madeUpWords)
      : telling(onPart, (own) => own.hear(placeOf(name), locales[language])),
  stopHearing: () => native?.stop(),
  async record(name) {
    if (!native) throw new Error('no recordings');
    return native.record(placeFor(name).uri);
  },
  endRecord: async () => native?.endRecord(),
};
