/** What is open, and where the voice is, for a page that shows it. */

import { useSyncExternalStore } from 'react';

import { getDesk, narrator, subscribeDesk } from '@/state/desk';

export const useDesk = () => useSyncExternalStore(subscribeDesk, getDesk, getDesk);
const getNow = () => narrator.now;
export const useNarration = () => useSyncExternalStore(narrator.subscribe, getNow, getNow);
/** One part of it, so a page isn't drawn again with every word. */
export function useNarrationPart<T extends string | number | boolean>(
  pick: (now: typeof narrator.now) => T,
): T {
  const get = () => pick(narrator.now);
  return useSyncExternalStore(narrator.subscribe, get, get);
}
