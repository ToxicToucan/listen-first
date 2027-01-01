/** A browser has no translator. A few sentences are here, for trying the pages on a computer. */

import type { Mark } from '@/domain/phrases';

import type { Translator } from './translator.types';

/** French, English, and which words became what. */
const known: [string, string, [string, number, number][]][] = [
  [
    "Je m'appelle Camille et j'habite à Lyon.",
    'My name is Camille and I live in Lyon.',
    [
      ['My name is', 0, 2],
      ['Camille', 3, 3],
      ['and', 4, 4],
      ['I live', 5, 6],
      ['in', 7, 7],
      ['Lyon', 8, 8],
    ],
  ],
  [
    'Une histoire se répète, et Orla signe ici sa première bande dessinée à travers un siècle de haine.',
    'A story repeats itself, and Orla is signing her first comic book here through a century of hatred.',
    [
      ['A', 0, 0],
      ['story', 1, 1],
      ['repeats', 3, 3],
      ['itself', 2, 2],
      ['and', 4, 4],
      ['Orla', 5, 5],
      ['is signing', 6, 6],
      ['her', 8, 8],
      ['first', 9, 9],
      ['comic', 11, 11],
      ['book', 10, 10],
      ['here', 7, 7],
      ['through', 12, 13],
      ['a', 14, 14],
      ['century', 15, 15],
      ['of', 16, 16],
      ['hatred', 17, 17],
    ],
  ],
  [
    'Le petit robot est perdu !',
    'The little robot is lost!',
    [
      ['The', 0, 0],
      ['little', 1, 1],
      ['robot', 2, 2],
      ['is lost', 3, 4],
    ],
  ],
  [
    'Où est-il passé ?',
    'Where did he go?',
    [
      ['Where', 0, 0],
      ['did', 1, 1],
      ['he', 2, 2],
      ['go', 3, 3],
    ],
  ],
];
const words: Record<string, string> = { appelle: 'call', habite: 'live', perdu: 'lost', passé: 'passed' };

export const translator: Translator = {
  state: async () => 'ready',
  download: async () => true,
  async translate(text) {
    const found = known.find(([french]) => french === text.replace(/’/g, "'"));
    if (!found) return { text: `(English for: ${text})`, marks: [] };
    let from = 0;
    const marks: Mark[] = found[2].map(([piece, first, last]) => {
      from = found[1].indexOf(piece, from);
      return { from, to: (from += piece.length), first, last };
    });
    return { text: found[1], marks };
  },
  single: async (asked) => asked.map((word) => words[word.toLowerCase()] ?? word),
};
