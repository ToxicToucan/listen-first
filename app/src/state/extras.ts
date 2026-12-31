/** Everything that is off until it is switched on, and what was set in it. */

import type { Saying } from '@/domain/sayings';
import { library } from '@/storage/library';
import type { Practice } from '@/voice/take';

import { store } from './store';

export type ExtraId = 'french' | 'comics' | 'sayings' | 'send';
export type Extras = Record<ExtraId, boolean> & {
  /** Words that are said another way than they are written. */
  says: Saying[];
  practice: Practice;
  /** French stays covered until it was said. */
  isHiding: boolean;
};

export const extras = store<Extras>({
  french: false,
  comics: false,
  sayings: false,
  send: false,
  says: [],
  practice: { times: 1, hasGap: false },
  isHiding: false,
});

export function setExtras(change: Partial<Extras>) {
  extras.set(change);
  void library.setSetting('extras', JSON.stringify(extras.get()));
}

export function readExtras(saved: string | undefined) {
  try {
    if (saved) extras.set(JSON.parse(saved) as Partial<Extras>);
  } catch {
    // They stay off.
  }
}

/** What counts while a part is switched off. */
export const saysNow = () => (extras.get().sayings ? extras.get().says : []);
export const practiceNow = (): Practice =>
  extras.get().french ? extras.get().practice : { times: 1, hasGap: false };
