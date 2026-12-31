/** Translates between French and English, on the iPhone itself. */

import type { Language } from '@/domain/language';
import type { Mark } from '@/domain/phrases';

/** `old` is an iOS without it, and `none` a phone or a browser that can't. */
export type TranslatorState = 'ready' | 'download' | 'never' | 'old' | 'none';
export type Translator = {
  state(): Promise<TranslatorState>;
  /** iOS asks whether the two languages may be downloaded. True when they are there. */
  download(): Promise<boolean>;
  /** `words` are the places of the words, and the marks say where each of them went. */
  translate(
    text: string,
    words: [number, number][],
    from: Language,
  ): Promise<{ text: string; marks: Mark[] }>;
  /** Single words of French. */
  single(words: string[]): Promise<string[]>;
};
