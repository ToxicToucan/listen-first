/** A browser and a simulator have no translator. A few sentences are here, and the rest goes word by word. */

import { meaningsOf, partsOf } from '@/domain/gloss';
import type { Language } from '@/domain/language';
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
    "Le soir, quand le vent se lève sur le port, Orla monte les marches de la tour, remonte l'horloge de la vieille lampe, compte deux cents tours à voix haute, et regarde la mer pendant que les bateaux rentrent, un par un, vers les maisons du village où les fenêtres brillent déjà, et personne ne parle, parce que tout le monde écoute le bruit des vagues contre les pierres, comme chaque soir depuis trente et un ans, sans jamais manquer une seule nuit.",
    'In the evening, when the wind rises over the harbor, Orla climbs the steps of the tower, winds the clock of the old lamp, counts two hundred turns out loud, and watches the sea while the boats come home, one by one, towards the houses of the village where the windows already shine, and nobody speaks, because everyone is listening to the sound of the waves against the stones, like every evening for thirty-one years, without ever missing a single night.',
    [
      ['wind', 4, 4],
      ['harbor', 9, 9],
      ['Orla', 10, 10],
      ['steps', 13, 13],
      ['tower', 16, 16],
      ['clock', 19, 19],
      ['lamp', 23, 23],
      ['hundred', 26, 26],
      ['sea', 34, 34],
      ['boats', 38, 38],
      ['houses', 45, 45],
      ['village', 47, 47],
      ['windows', 50, 50],
      ['nobody', 54, 54],
      ['everyone', 61, 61],
      ['sound', 64, 64],
      ['waves', 66, 66],
      ['stones', 69, 69],
      ['years', 77, 77],
      ['night', 83, 83],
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
const words: Record<string, string> = {
  appelle: 'call',
  habite: 'live',
  perdu: 'lost',
  passé: 'passed',
  remonte: 'winds up',
  horloge: 'clock',
  lampe: 'lamp',
  chaque: 'each',
  soir: 'evening',
};

/** Each word by itself. It is no good English, but it has as many words and marks as a real one. */
function byWords(text: string, from: Language) {
  let made = '';
  const marks: Mark[] = [];
  (from === 'fr' ? partsOf(text) : []).forEach(({ word }, at) => {
    const english = meaningsOf(word)?.[0] ?? words[word.toLowerCase()] ?? word;
    if (made) made += ' ';
    marks.push({ from: made.length, to: made.length + english.length, first: at, last: at });
    made += english;
  });
  return { text: made ? `${made}.` : `(${text})`, marks };
}

export const madeUp: Translator = {
  state: async () => 'ready',
  download: async () => true,
  async translate(text, _, language) {
    const found = known.find(([french]) => french === text.replace(/’/g, "'"));
    if (!found) return byWords(text, language);
    let from = 0;
    const marks: Mark[] = found[2].map(([piece, first, last]) => {
      from = found[1].indexOf(piece, from);
      return { from, to: (from += piece.length), first, last };
    });
    return { text: found[1], marks };
  },
  single: async (asked) => asked.map((word) => words[word.toLowerCase()] ?? word),
};
