/** What a page shows from the extras, the translator and the study words. */

import { useSyncExternalStore } from 'react';

import { adding } from '@/state/adding';
import { extras } from '@/state/extras';
import type { Store } from '@/state/store';
import { lastPlace } from '@/state/last-place';
import { marks } from '@/state/marks';
import { browsing } from '@/state/browsing';
import { myVoice } from '@/state/my-voice';
import { backups } from '@/state/backup';
import { decks } from '@/state/deck';
import { progress } from '@/state/course';
import { search } from '@/state/search';
import { sayFirst } from '@/state/say-first';
import { marksNow, study } from '@/state/study';
import { translating, translationIn } from '@/state/translating';
import type { Mark } from '@/domain/known';
import type { Language } from '@/domain/language';

export function useStore<T extends object>({ subscribe, get }: Store<T>): T {
  return useSyncExternalStore(subscribe, get, get);
}
export const useExtras = () => useStore(extras);
export const useTranslating = () => useStore(translating);
/** One translation, so a line isn't drawn again when another one arrives. */
export const useTranslation = (text: string, language: Language) => {
  const get = () => translationIn(translating.get(), text, language);
  return useSyncExternalStore(translating.subscribe, get, get);
};
export const useMyVoice = () => useStore(myVoice);
export const useAdding = () => useStore(adding);
export const useLastPlace = () => useStore(lastPlace).place;
export const useMarks = () => useStore(marks);
export const useDeck = () => useStore(decks);
export const useBackups = () => useStore(backups);
export const useSearch = () => useStore(search);
export const useProgress = () => useStore(progress);
export const useStudy = () => useStore(study);
export const useSayFirst = () => useStore(sayFirst);
export const useBrowsing = () => useStore(browsing);

/** What a word is marked as, by its base form. */
export const useMarkOf = (base: string): Mark => {
  useBrowsing();
  const get = () => marksNow().get(base) ?? 'new';
  return useSyncExternalStore(study.subscribe, get, get);
};
