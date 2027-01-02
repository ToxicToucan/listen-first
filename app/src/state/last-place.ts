/** Where someone was reading last: a text, or a website. The strip on iPhone Duo has a key that goes back there. */

import { keepSetting } from './keep';
import { store } from './store';

export type LastPlace =
  | { kind: 'text'; id: string; what: 'text' | 'file' | 'comic' | 'recording' }
  /** `y` is how far down the page was. */
  | { kind: 'web'; address: string; title: string; y: number };

export const lastPlace = store<{ place: LastPlace | null }>({ place: null });

export function rememberPlace(place: LastPlace) {
  const old = lastPlace.get().place;
  const isSame = JSON.stringify(old) === JSON.stringify(place);
  if (isSame) return;
  lastPlace.set({ place });
  void keepSetting('lastPlace', JSON.stringify(place));
}

/** What was kept, when the app starts. */
export function readLastPlace(saved: LastPlace | null) {
  if (!lastPlace.get().place && (saved?.kind === 'text' || saved?.kind === 'web'))
    lastPlace.set({ place: saved });
}
