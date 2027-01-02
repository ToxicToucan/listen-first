/** Looking through the words of a deck. The page of a word goes on in the same list. */

import { lessonsIn, type Lesson } from '@/domain/lessons';
import type { DeckWord } from '@/domain/deck';
import type { Order } from '@/domain/browse';
import { bareWord, type Dictionary } from '@/domain/dictionary';
import { basicsIn, placeIn } from '@/domain/basics';
import type { Meaning } from '@/domain/translation';
import { assetText } from '@/files/asset-text';

import { decks } from './deck';
import { store } from './store';
import { openDictionary } from './translating';

type Browsing = {
  order: Order;
  /** What is in the list now. */
  shown: DeckWord[];
  /** The dictionary, the lessons, our own common words and how words sound, once they are open. */
  books: { dictionary: Dictionary; lessons: Map<string, Lesson>; basics: DeckWord[]; sounds: string } | null;
};
export const browsing = store<Browsing>({ order: 'deck', shown: [], books: null });

export async function openBooks(): Promise<void> {
  if (browsing.get().books) return;
  // What can't be read is left out, and the words are still there.
  const textOf = (asset: number) => assetText(asset).catch(() => '');
  const [dictionary, lessons, ours, sounds] = await Promise.all([
    openDictionary(),
    textOf(require('../../assets/french/lessons.txt')).then(lessonsIn),
    textOf(require('../../assets/french/basics.txt')).then(basicsIn),
    textOf(require('../../assets/french/sounds.txt')),
  ]);
  for (const [word, lesson] of ours.lessons) if (!lessons.has(word)) lessons.set(word, lesson);
  browsing.set({ books: { dictionary, lessons, basics: ours.words, sounds } });
}
export const lessonFor = (word: string): Lesson | null =>
  browsing.get().books?.lessons.get(bareWord(word)) ?? null;

/** The page of a word: in the deck when it has a card there, or else in our own common words. */
export function pageFor({ card, word, entries }: Meaning): { shown: DeckWord[]; at: number } | null {
  const deck = decks.get().deck?.file.words ?? [];
  const at = card ? deck.indexOf(card) : -1;
  if (at >= 0) return { shown: deck, at };
  const basics = browsing.get().books?.basics ?? [];
  const own = placeIn(basics, [word, ...entries.map(({ base }) => base)]);
  return own >= 0 ? { shown: basics, at: own } : null;
}
