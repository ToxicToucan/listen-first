/** Looking through the words of a deck. The page of a word goes on in the same list. */

import { lessonsIn, type Lesson } from '@/domain/lessons';
import type { DeckWord } from '@/domain/deck';
import type { Order } from '@/domain/browse';
import { bareWord, type Dictionary } from '@/domain/dictionary';
import { assetText } from '@/files/asset-text';

import { store } from './store';
import { openDictionary } from './translating';

type Browsing = {
  order: Order;
  /** What is in the list now. */
  shown: DeckWord[];
  /** The dictionary and the lessons, once they are open. */
  books: { dictionary: Dictionary; lessons: Map<string, Lesson> } | null;
};
export const browsing = store<Browsing>({ order: 'deck', shown: [], books: null });

export async function openBooks(): Promise<void> {
  if (browsing.get().books) return;
  const [dictionary, lessons] = await Promise.all([
    openDictionary(),
    // Without the lessons the words are still there.
    assetText(require('../../assets/french/lessons.txt')).then(lessonsIn, () => new Map<string, Lesson>()),
  ]);
  browsing.set({ books: { dictionary, lessons } });
}
export const lessonFor = (word: string): Lesson | null =>
  browsing.get().books?.lessons.get(bareWord(word)) ?? null;
