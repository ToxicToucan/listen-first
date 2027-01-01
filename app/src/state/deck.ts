/** The player's own deck from Anki. Its words are marked wherever French is shown with English. */

import { Deck, type DeckFile } from '@/domain/deck';
import { bytesOf } from '@/files/bytes';
import { keepDeck, keptDeck, readDeck } from '@/storage/deck-file';

import { store } from './store';

export const decks = store<{ deck: Deck | null }>({ deck: null });
const put = (file: DeckFile | null) => decks.set({ deck: file && new Deck(file) });

let reading: Promise<void> | null = null;
export const openDeck = (): Promise<void> => (reading ??= keptDeck().then(put, () => put(null)));

/** True when there were words in it. The deck that was there before is replaced. */
export async function takeDeck(file: string, name: string): Promise<boolean> {
  await openDeck();
  const deck = await readDeck(await bytesOf(file), name).catch(() => null);
  if (!deck?.words.length) return false;
  keepDeck(deck);
  put(deck);
  return true;
}

/** Gives back what puts it there again. */
export function dropDeck(): () => void {
  const old = decks.get().deck?.file ?? null;
  const change = (file: DeckFile | null) => {
    keepDeck(file);
    put(file);
  };
  change(null);
  return () => change(old);
}
