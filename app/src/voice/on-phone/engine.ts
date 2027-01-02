/** Connects to the voices in modules/kokoro, modules/phonon and modules/pokka. Null before iOS 18, and where the app was built without them. */

import { requireOptionalNativeModule, type NativeModule } from 'expo';

declare class KokoroEngine extends NativeModule {
  isSupported(): boolean;
  isInstalled(folder: string): boolean;
  prepare(folder: string): Promise<void>;
  warm(folder: string): Promise<void>;
  say(folder: string, numbers: number[], style: number[]): Promise<Uint8Array>;
  rest(): Promise<void>;
}
declare class Phonon extends NativeModule {
  isSupported(): boolean;
  isInstalled(folder: string): boolean;
  /** Unpacks the download, gets it ready for this iPhone and deletes the download. */
  install(download: string, folder: string, speakers: string[]): Promise<void>;
  /** 24,000 numbers of 4 bytes a second. Null when it was stopped. */
  speak(folder: string, speaker: string, text: string): Promise<Uint8Array | null>;
  stop(): void;
  rest(): Promise<void>;
}
declare class Pokka extends NativeModule {
  isSupported(): boolean;
  /** Opens the voice, which is quick. It throws when a file is missing or broken. */
  prepare(folder: string): Promise<void>;
  /**
   * Starts to say a text under a number of its own. A temperature of 0 is the usual one, and `finish` is empty or
   * has the eight numbers of PokkaFinish in pokka.h. `next` gives what was made since the last time, as in pieces.ts.
   */
  start(
    id: number,
    folder: string,
    speaker: string,
    text: string,
    temperature: number,
    finish: number[],
  ): void;
  next(id: number): Promise<Uint8Array>;
  stop(id: number): void;
  rest(): Promise<void>;
}
const kokoro = requireOptionalNativeModule<KokoroEngine>('KokoroEngine');
const phonon = requireOptionalNativeModule<Phonon>('Phonon');
const pokka = requireOptionalNativeModule<Pokka>('Pokka');
export const engines = {
  kokoro: kokoro?.isSupported() ? kokoro : null,
  phonon: phonon?.isSupported() ? phonon : null,
  pokka: pokka?.isSupported() ? pokka : null,
};
