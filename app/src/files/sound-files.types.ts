/** Recordings: kept in one kind of file, played in parts, made with the microphone and written down. */

import type { HeardWord } from '@/domain/heard';
import type { Language } from '@/domain/language';

/** `never` is a phone or a browser that can't. */
export type HearingState = 'ready' | 'download' | 'never';

export type SoundFiles = {
  /** Keeps the sound of a file, also of a video, under this name in the folder of a text. Returns its seconds. */
  keep(file: string, name: string, onPart: (share: number) => void): Promise<number>;
  drop(name: string): void;
  /** A part of it, as the player takes it: 16-bit samples, 24,000 a second. */
  read(name: string, from: number, to: number): Promise<Uint8Array>;
  /** If what is said can be written down without internet. */
  hearing(language: Language): Promise<HearingState>;
  hear(name: string, language: Language, onPart: (share: number) => void): Promise<HeardWord[]>;
  stopHearing(): void;
  /** Turns the microphone on. False when that isn't allowed. */
  record(name: string): Promise<boolean>;
  endRecord(): Promise<void>;
};
