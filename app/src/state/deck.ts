/** The player's own decks from Anki. Where two have the same word, the first one comes first. */

import { Deck, type DeckWord } from '@/domain/deck';
import { deckMedia, keepDecks, keptDecks, readDeck } from '@/storage/deck-file';
import { stopSample, turnSample, useSample } from '@/voice/sample';

import { store } from './store';

export const decks = store<{ all: Deck[] }>({ all: [] });
const change = (all: Deck[]) => {
  keepDecks(all.map(({ file }) => file));
  decks.set({ all });
};

let reading: Promise<void> | null = null;
export const openDeck = (): Promise<void> =>
  (reading ??= keptDecks().then(
    (files) => decks.set({ all: files.map((file) => new Deck(file)) }),
    () => undefined,
  ));

/** Its place among the decks, or null when there are no words in it. The same deck again takes the place of the old one, and another goes after it. */
export async function takeDeck(file: string, name: string): Promise<number | null> {
  await openDeck();
  const read = await readDeck(file, name).catch(() => null);
  if (!read?.words.length) return null;
  const { all } = decks.get();
  const old = all.find((one) => one.file.name === read.name);
  const deck = new Deck({ ...read, isPlain: old?.file.isPlain });
  const isThere = !!old;
  change(isThere ? all.map((one) => (one.file.name === read.name ? deck : one)) : [...all, deck]);
  return decks.get().all.indexOf(deck);
}

/** Gives back what puts it there again. */
export function dropDeck(deck: Deck): () => void {
  const old = decks.get().all;
  const at = old.indexOf(deck);
  change(old.filter((one) => one !== deck));
  return () => {
    const { all } = decks.get();
    change([...all.slice(0, at), deck, ...all.slice(at)]);
  };
}
/** Shows a line under its words in a translation, or none. */
export const setLine = (deck: Deck, hasLine: boolean) =>
  change(decks.get().all.map((one) => (one === deck ? new Deck({ ...deck.file, isPlain: !hasLine }) : one)));
export const putFirst = (deck: Deck) => change([deck, ...decks.get().all.filter((one) => one !== deck)]);

/** The deck that a card is from. Our own cards have none. */
export const deckWith = (card: DeckWord): Deck | undefined => decks.get().all.find((one) => one.has(card));

/** A sound or a picture of a card, as a file. */
export const mediaOf = async (card: DeckWord | null, what: 'sound' | 'lineSound' | 'picture') => {
  const name = card?.[what];
  const deck = card && deckWith(card);
  return deck && name ? deckMedia(deck.file, name).catch(() => null) : null;
};
/** Plays what was recorded for a card. False when there is nothing, and then a voice can say it. */
export async function playCard(card: DeckWord, what: 'sound' | 'lineSound'): Promise<boolean> {
  const file = await mediaOf(card, what);
  if (file) turnSample(file);
  return !!file;
}
export const stopCard = stopSample;
/** If something recorded is heard now. */
export const useRecorded = () => typeof useSample() === 'string';
