/** A browser opens no decks. Three cards of our own are here, for trying the pages on a computer. */

import { deckOf, type DeckFile } from '@/domain/deck';

const names = ['Word', 'Definition', 'Example Sentence', 'Example Translation', 'Irregular Forms 1'];
export const readDeck = async (_: string, name: string): Promise<DeckFile> =>
  kept.some((deck) => deck.name !== name) ? other(name) : sample(name);
/** A second one is made another way, and has more words. */
const otherNames = ['French', 'Additions', 'English', 'Example', 'Example English', 'Part of Speech', 'IPA'];
const other = (name: string) =>
  deckOf(
    name,
    [
      ['une histoire', '', 'story, tale', 'on lit une histoire', 'we are reading a story', 'n', '[istwaʀ]'],
      ['un siècle', '', 'century', 'un siècle de paix', 'a century of peace', 'n(pl)', '[sjɛkl]'],
      ['un/une enfant', '', 'child', 'les enfants rient', 'the children laugh', 'nm, nf', '[ɑ͂fɑ͂]'],
    ].map((values) => ({ names: otherNames, values })),
  );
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
let kept: DeckFile[] = [];
export const keptDecks = async (): Promise<DeckFile[]> => kept;
export const keepDecks = (decks: DeckFile[]): void => void (kept = decks);
export const deckMedia = async (): Promise<string | null> => null;
