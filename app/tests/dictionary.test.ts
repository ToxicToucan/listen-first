/** The French dictionary, and what stands under each word of a sentence. */
import { readFileSync } from 'fs';
import { join } from 'path';

import { Dictionary, kindOf } from '@/domain/dictionary';
import type { Mark } from '@/domain/phrases';
import { placesToMark, translationOf, wordsOf } from '@/domain/translation';

const dictionary = new Dictionary(readFileSync(join(__dirname, '../assets/french/words.txt'), 'utf8'));

test('a word has its base form, its kind and its meanings', () => {
  const [repeat] = dictionary.of('Répète');
  expect(repeat).toMatchObject({ base: 'répéter', kind: 'v' });
  expect(repeat.meanings[0]).toMatch(/^to repeat/);
  expect(kindOf(dictionary.of('histoire')[0])).toBe('noun, feminine');
  expect(dictionary.of('signe').map(({ base }) => base)).toEqual(['signe', 'signer']);
  expect(dictionary.of('bandes dessinées')[0].base).toBe('bande dessinée');
  expect(dictionary.of('Siobhan')).toEqual([]);
});

test('an expression is one word, and two small words are not', () => {
  const words = (text: string) => wordsOf(text, dictionary).map(({ word }) => word);
  expect(words('Il signe sa première bande dessinée, à travers la saga.')).toEqual([
    'Il',
    'signe',
    'sa',
    'première',
    'bande dessinée',
    'à travers',
    'la',
    'saga',
  ]);
  expect(words('Il y a de la haine.')).toEqual(['Il y a', 'de', 'la', 'haine']);
});

/** Each French part with the English it became. */
const shown = (french: string, english: string, pairs: [string, string][]) =>
  found(french, english, pairs).words;
const found = (french: string, english: string, pairs: [string, string][]) => {
  const places = placesToMark(french, 'fr');
  const marks: Mark[] = pairs.map(([from, to]) => {
    const number = places.findIndex(([start, end]) => french.slice(start, end) === from);
    const at = english.indexOf(to);
    return { from: at, to: at + to.length, first: number, last: number };
  });
  marks.sort((a, b) => a.from - b.from);
  return translationOf(french, 'fr', { text: english, marks }, new Map(), dictionary);
};

test('no word is left without a meaning, also when the translator has no single words', () => {
  const words = shown(
    'Comme une histoire qui se répète, Boréal nous embarque avec Orla Finch, qui signe ici sa bande dessinée.',
    'Like a story that repeats itself, Boréal takes us with Orla Finch, who is signing her comic book here.',
    [
      ['histoire', 'story'],
      ['répète', 'repeats'],
      ['Boréal', 'Boréal'],
      ['nous', 'us'],
      ['embarque', 'takes'],
      ['Orla', 'Orla'],
      ['signe', 'is signing'],
      ['bande', 'book'],
      ['dessinée', 'comic'],
    ],
  );
  const said = Object.fromEntries(words.map(({ word, short }) => [word, short]));
  expect(said).toMatchObject({
    histoire: 'story',
    répète: 'repeat',
    Boréal: 'Boréal',
    nous: 'us',
    embarque: 'board',
    Orla: 'Orla',
    Finch: 'Finch',
    signe: 'sign',
    'bande dessinée': 'comic book',
  });
  const one = (name: string) => words.find(({ word }) => word === name)!;
  expect(one('nous').here).toBe('us');
  expect(one('bande dessinée').here).toBe('comic book');
  // The sentence says that it is the verb.
  expect(one('signe').entries[0].base).toBe('signer');
});

test('an expression and "ne … pas" have one color, also when the translator only names a part', () => {
  const french = 'Mémoires d’une famille : parce que la vie n’est pas toujours un jeu, à travers de siècles';
  const { frenchPieces, englishPieces, words } = found(
    french,
    'Memoirs of a family: because life is not always a game, through centuries',
    [
      ['que', 'because'],
      ['vie', 'life'],
      ['est', 'is'],
      ['pas', 'not'],
      ['travers', 'through'],
      ['siècles', 'centuries'],
    ],
  );
  const inColor = (name: string) => {
    const at = french.indexOf(name);
    return frenchPieces.find(({ from, to }) => from <= at && at + name.length <= to)?.phrase;
  };
  expect(inColor('parce que')).toBe(englishPieces[0].phrase);
  expect(inColor('n’')).toBe(inColor('pas'));
  expect(inColor('à travers')).toBeDefined();
  // What isn't known stays plain.
  expect(inColor('la')).toBeUndefined();
  expect(inColor('de')).toBeUndefined();
  expect(words.find(({ word }) => word === 'parce que')?.here).toBe('because');
});

test('the words around one tell a noun from a verb', () => {
  const first = (french: string, name: string) =>
    translationOf(french, 'fr', { text: '', marks: [] }, new Map(), dictionary).words.find(
      ({ word }) => word === name,
    )?.entries[0];
  const story = "Orla monte les marches, remonte l'horloge de la vieille lampe, et compte deux cents tours.";
  expect(first(story, 'monte')?.base).toBe('monter');
  expect(first(story, 'remonte')?.base).toBe('remonter');
  expect(first(story, 'compte')?.base).toBe('compter');
  expect(first(story, 'lampe')?.base).toBe('lampe');
  expect(first('Il ouvre un compte.', 'compte')?.kind).toBe('n');
});

test('a meaning that only says what was said before is left out', () => {
  const [count] = dictionary.of('compte').filter(({ kind }) => kind === 'v');
  expect(count.meanings.filter((one) => one.includes('to comprise'))).toHaveLength(1);
});
