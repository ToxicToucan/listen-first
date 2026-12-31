/** A small box with what a part of the app knows. Pages are told when it changes. */

import { Listeners } from '@/domain/listeners';

export type Store<T extends object> = {
  get: () => T;
  set: (change: Partial<T>) => void;
  subscribe: (listener: () => void) => () => void;
};

export function store<T extends object>(first: T): Store<T> {
  let now = first;
  const listeners = new Listeners();
  return {
    get: () => now,
    set(change) {
      now = { ...now, ...change };
      listeners.tell();
    },
    subscribe: listeners.add,
  };
}
