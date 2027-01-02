/** The player's own deck from Anki. Its words are marked wherever French is shown with English. */

import { Deck, type DeckFile, type DeckWord } from '@/domain/deck';
import { deckMedia, keepDeck, keptDeck, readDeck } from '@/storage/deck-file';
import { stopSample, turnSample, useSample } from '@/voice/sample';

import { store } from './store';

export const decks = store<{ deck: Deck | null }>({ deck: null });
const put = (file: DeckFile | null) => decks.set({ deck: file && new Deck(file) });

let reading: Promise<void> | null = null;
export const openDeck = (): Promise<void> => (reading ??= keptDeck().then(put, () => put(null)));

/** True when there were words in it. The deck that was there before is replaced. */
export async function takeDeck(file: string, name: string): Promise<boolean> {
  await openDeck();
  const deck = await readDeck(file, name).catch(() => null);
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

/** A file of the deck that is in use. */
export const mediaOf = async (name: string | undefined): Promise<string | null> => {
  const file = decks.get().deck?.file;
  return file && name ? deckMedia(file, name).catch(() => null) : null;
};
/** Plays what was recorded for a card. False when there is nothing, and then a voice can say it. */
export async function playCard(card: DeckWord, what: 'sound' | 'lineSound'): Promise<boolean> {
  const file = await mediaOf(card[what]);
  if (file) turnSample(file);
  return !!file;
}
export const stopCard = stopSample;
/** If something recorded is heard now. */
export const useRecorded = () => typeof useSample() === 'string';
