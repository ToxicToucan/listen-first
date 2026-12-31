/** Apple's own translator, through modules/translator. */

import { requireOptionalNativeModule, type NativeModule } from 'expo';

import type { Mark } from '@/domain/phrases';

import type { Translator, TranslatorState } from './translator.types';

declare class Native extends NativeModule {
  state(from: string, to: string): Promise<TranslatorState>;
  download(from: string, to: string): Promise<boolean>;
  translate(
    text: string,
    words: [number, number][],
    from: string,
    to: string,
  ): Promise<{ text: string; marks: Mark[] }>;
  single(words: string[], from: string, to: string): Promise<string[]>;
}
const native = requireOptionalNativeModule<Native>('Translator');

export const translator: Translator = {
  state: async () => (native ? native.state('fr', 'en') : 'none'),
  download: async () => (native ? native.download('fr', 'en') : false),
  async translate(text, words, from) {
    if (!native) throw new Error('no translator');
    return native.translate(text, words, from, from === 'fr' ? 'en' : 'fr');
  },
  async single(words) {
    if (!native || words.length === 0) return [];
    return native.single(words, 'fr', 'en');
  },
};
