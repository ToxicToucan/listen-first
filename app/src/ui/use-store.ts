/** What a page shows from the extras, the translator and the study words. */

import { useSyncExternalStore } from 'react';

import { extras } from '@/state/extras';
import type { Store } from '@/state/store';
import { marks } from '@/state/marks';
import { decks } from '@/state/deck';
import { study } from '@/state/study';
import { translating } from '@/state/translating';

function useStore<T extends object>({ subscribe, get }: Store<T>): T {
  return useSyncExternalStore(subscribe, get, get);
}
export const useExtras = () => useStore(extras);
export const useTranslating = () => useStore(translating);
export const useMarks = () => useStore(marks);
export const useDeck = () => useStore(decks);
export const useStudy = () => useStore(study);
