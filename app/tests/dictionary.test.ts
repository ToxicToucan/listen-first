/** The French dictionary, and what stands under each word of a sentence. */
import { readFileSync } from 'fs';
import { join } from 'path';

import { Dictionary } from '@/domain/dictionary';
import type { Mark } from '@/domain/phrases';
import { wordsOf } from '@/domain/expressions';
import { soundOf, tapLight, tapsOn } from '@/domain/taps';
import { briefOf, placesToMark, translationOf } from '@/domain/translation';

const dictionary = new Dictionary(readFileSync(join(__dirname, '../assets/french/words.txt'), 'utf8'));

test('a word has its base form, its kind and its meanings', () => {
  const [repeat] = dictionary.of('Répète');
  expect(repeat).toMatchObject({ base: 'répéter', kind: 'v' });
  expect(repeat.meanings[0]).toMatch(/^to repeat/);
  expect(dictionary.of('histoire')[0]).toMatchObject({ kind: 'n', gender: 'f' });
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
    répète: 'repeats',
    Boréal: 'Boréal',
    nous: 'us',
    // Word for word. Its popup says that it became "takes" here.
    embarque: 'boards',
    Orla: 'Orla',
    Finch: 'Finch',
    signe: 'signs',
    'bande dessinée': 'strip drawn',
  });
  const one = (name: string) => words.find(({ word }) => word === name)!;
  expect(one('nous').here).toBe('us');
  expect(one('bande dessinée').here).toBe('comic book');
  // The sentence says that it is the verb.
  expect(one('signe').entries[0].base).toBe('signer');
});

test('an expression and "ne … pas" have one color, also when the translator only names a part', () => {
  const french = 'Mémoires d’une famille : parce que la vie n’est pas toujours un jeu, à travers de siècles';
  const english = 'Memoirs of a family: because life is not always a game, through centuries';
  const { frenchPieces, englishPieces, words } = found(french, english, [
    ['que', 'because'],
    ['vie', 'life'],
    ['est', 'is'],
    ['pas', 'not'],
    ['travers', 'through'],
    ['siècles', 'centuries'],
  ]);
  const inColor = (name: string) => {
    const at = french.indexOf(name);
    return frenchPieces.find(({ from, to }) => from <= at && at + name.length <= to)?.phrase;
  };
  const inEnglish = (name: string) =>
    englishPieces.find(({ from, to }) => english.slice(from, to) === name)?.phrase;
  expect(inColor('parce que')).toBe(inEnglish('because'));
  expect(inColor('n’')).toBe(inColor('pas'));
  expect(inColor('à travers')).toBeDefined();
  // "La vie" is just "life", and "de siècles" is "centuries".
  expect(inColor('la vie')).toBe(inColor('vie'));
  expect(inColor('de siècles')).toBe(inColor('siècles'));
  expect(words.find(({ word }) => word === 'la')?.here).toBe(null);
  // The translator said nothing about these, and both sides have one that means the same.
  expect(inColor('toujours')).toBe(inEnglish('always'));
  expect(inColor('famille')).toBe(inEnglish('a family'));
  expect(words.find(({ word }) => word === 'parce que')?.here).toBe('because');
});

test('a word has the same color in the sentence and word by word, and the longest expression wins', () => {
  const french = 'Un coup d’essai qui a tout du coup de maître…';
  const { frenchPieces, words } = found(french, 'A trial that has definitely mastered everything...', [
    ['Un', 'A'],
    ['essai', 'trial'],
    ['qui', 'that'],
    ['a', 'has definitely'],
    ['maître', 'mastered'],
    ['tout', 'everything'],
  ]);
  expect(words.map(({ word }) => word)).toEqual([
    'Un',
    'coup d’essai',
    'qui',
    'a',
    'tout',
    'du',
    'coup de maître',
  ]);
  const colors = frenchPieces.map(({ from, to, phrase }) => [french.slice(from, to), phrase]);
  expect(colors).toEqual([
    ['Un', 0],
    ['coup d’essai', 1],
    ['qui', 2],
    ['a', 3],
    ['tout', 4],
    ['du coup de maître', 5],
  ]);
  for (const { from, to, phrase } of words)
    for (let at = from; at < to; at++)
      expect(frenchPieces.find((one) => one.from <= at && at < one.to)?.phrase).toBe(phrase);
  const parts = (text: string) => wordsOf(text, dictionary).map(({ word }) => word);
  expect(parts('La ferme est loin.')).toEqual(['La', 'ferme', 'est', 'loin']);
  expect(parts('Il donne un coup.')).toEqual(['Il', 'donne', 'un', 'coup']);
  expect(parts('Un peu de thé, du coup.')).toEqual(['Un peu', 'de', 'thé', 'du coup']);
});

test('under a word stands what it means word for word, and never how it is used', () => {
  const { words, frenchPieces, englishPieces } = found(
    'Il y a des vies, et elle ne rit plus.',
    'There are lives, and she no longer laughs.',
    [
      ['vies', 'lives'],
      ['plus', 'no longer'],
      ['rit', 'laughs'],
    ],
  );
  const short = Object.fromEntries(words.map((one) => [one.word, one.short]));
  expect(short).toMatchObject({ 'Il y a': 'there is', vies: 'lives', plus: 'no longer' });
  const literal = (text: string, name: string) =>
    found(text, '', []).words.find(({ word }) => word === name)?.short;
  expect(literal('Un coup d’essai.', 'coup d’essai')).toMatch(/^stroke of (trial|test|try)$/);
  expect(literal('Il donne un coup.', 'coup')).toBe('stroke');
  expect(literal('Il est parti parce que tu es là.', 'parce que')).toBe('because');
  // In the form that the word has, and a name is the only thing that the translation says.
  const forms = (text: string) =>
    found(text, 'Nothing of this.', [])
      .words.map(({ short }) => short)
      .join(' ');
  expect(forms('Ils parlent vite mais elle parlait.')).toBe('they speak quickly but she was speaking');
  expect(forms('Tu viendras et il perdrait tout.')).toBe('you will come and he would lose all');
  expect(forms('Elle a mangé trois pommes.')).toBe('she has eaten three apples');
  expect(forms('Je parle et il parle.')).toBe('I speak and he speaks');
  expect(forms('Regarde les oiseaux !')).toBe('look at the birds');
  expect(forms('Une lettre écrite par un ami.')).toBe('a letter written by a friend');
  // Words that say by themselves what they mean together aren't an expression.
  expect(literal('Elle est en colère.', 'colère')).toBe('anger');
  expect(literal('Une tasse de thé.', 'tasse')).toBe('cup');
  // What stands after a noun is what it does, where the word could be both.
  expect(literal('Le vent souffle fort.', 'souffle')).toBe('blows');
  expect(literal('La reine porte une couronne.', 'porte')).toBe('carries');
  expect(literal('Il s’est rendu compte de son erreur.', 'compte')).toBe('account');
  expect(literal('La mer calme brille.', 'calme')).toBe('calm');
  expect(literal('C’est ta mère.', 'mère')).toBe('mother');
  expect(literal('J’en ai deux.', 'en')).toBe('of it');
  expect(literal('Viens s’il te plaît.', 's’il te plaît')).toBe('if he you pleases');
  expect(literal('Une pomme de terre.', 'pomme de terre')).toBe('apple of earth');
  expect(literal('Il habite en Chine.', 'Chine')).toBe('Chine');
  // Every word has a color, and here all of the English too.
  expect(frenchPieces.map(({ phrase }) => phrase)).toEqual([0, 1, 2, 3, 4, 5, 4]);
  expect(englishPieces).toHaveLength(6);
});

test('a phrase has each of its words in its popup, and knows which one was tapped', () => {
  const text = 'C’est un coup d’essai.';
  const one = found(text, 'It is a first try.', [['essai', 'first try']]);
  const phrase = one.words.find(({ word }) => word === 'coup d’essai')!;
  expect(phrase.here).toBe('first try');
  expect(phrase.inside.map(briefOf)).toEqual([
    { base: null, text: expect.stringMatching(/^stroke, /) },
    { base: 'de', text: 'of, from' },
    { base: null, text: expect.stringMatching(/^trial, /) },
  ]);
  // A tap on "essai" lights the whole phrase, and reading on starts at "essai".
  const tap = tapsOn(one, 'fr').find(({ from }) => from === text.indexOf('essai'))!;
  expect(tap.word).toBe(phrase);
  expect(tap.inside).toBe(phrase.inside[2]);
  expect(tapLight({ found: one, tap }, 'fr')).toEqual([
    expect.objectContaining({ from: text.indexOf('coup') }),
  ]);
  expect(soundOf({ found: one, tap })).toBe(phrase.word);
  // The English has no single word for it, so none is marked.
  expect(tapsOn(one, 'en').at(-1)).toMatchObject({ word: phrase });
  expect(tapsOn(one, 'en').at(-1)!.inside).toBeUndefined();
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

test('"deux cents" is two hundred, and "dix cents" is money', () => {
  const short = (french: string) => shown(french, 'x', []).map((word) => word.short);
  expect(short('Elle compte deux cents tours.')).toContain('two hundred');
  expect(short('Ça coûte dix cents.')).toContain('cents');
});
