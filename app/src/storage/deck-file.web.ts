/** A browser opens no decks. Three cards of our own are here, for trying the pages on a computer. */

import { deckOf, type DeckFile } from '@/domain/deck';

const names = ['Word', 'Definition', 'Example Sentence', 'Example Translation', 'Irregular Forms 1'];
export const readDeck = async (_: string, name: string): Promise<DeckFile> => sample(name);
const sample = (name: string) =>
  deckOf(name, [
    {
      names,
      values: ['une histoire', 'story, history', 'Cette histoire finit bien.', 'This story ends well.'],
    },
    { names, values: ['répéter', 'to repeat', 'Tu peux répéter ?', 'Can you repeat that?'] },
    {
      names,
      values: [
        'premier, première',
        'first',
        'C’est mon premier jour.',
        'It is my first day.',
        'premièrement',
      ],
    },
  ]);
let kept: DeckFile | null = null;
export const keptDeck = async (): Promise<DeckFile | null> => kept;
export const keepDeck = (deck: DeckFile | null): void => void (kept = deck);
export const deckMedia = async (): Promise<string | null> => null;
