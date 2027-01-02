import { readFileSync } from 'fs';
import { join } from 'path';

import { listed } from '@/domain/browse';
import { basicsIn, placeIn } from '@/domain/basics';
import { deckOf, nameOf } from '@/domain/deck';
import { bareWord, Dictionary } from '@/domain/dictionary';
import { lessonsIn } from '@/domain/lessons';
import { allSigns } from '@/domain/sound';
import { soundOfWord } from '@/domain/word-sounds';
import { wordAlone } from '@/domain/translation';

const read = (name: string) => readFileSync(join(__dirname, '../assets/french', name), 'utf8');
const dictionary = new Dictionary(read('words.txt'));
const names = ['Word', 'Definition', 'Irregular Forms 1'];
const cards: [string, string, string?][] = [
  ['une élève', 'pupil'],
  ['le chat', 'cat'],
  ['être', 'to be', 'sommes'],
  ['attraper', 'to catch'],
  ['œuf', 'egg'],
];
const { words } = deckOf(
  'Sample',
  cards.map(([word, meaning, form = '']) => ({ names, values: [word, meaning, form] })),
);
const find = (asked: string) => listed(words, asked, 'deck').map(({ word }) => word);

test('a word is found in both languages, without its accents and by another form', () => {
  expect(find('')).toHaveLength(5);
  expect(find('eleve')).toEqual(['une élève']);
  expect(find('oeuf')).toEqual(['œuf']);
  expect(find('somm')).toEqual(['être']);
  // "Cat" is the cat first, and then what starts with it.
  expect(find('cat')).toEqual(['le chat', 'attraper']);
  expect(find('to be')).toEqual(['être']);
  expect(find('zz')).toEqual([]);
  expect(listed(words, '', 'letters').map(({ word }) => word)).toEqual([
    'attraper',
    'le chat',
    'une élève',
    'être',
    'œuf',
  ]);
});

test('the page of a word has the card, all meanings and the other forms', () => {
  const word = wordAlone(words[1], dictionary);
  expect(word).toMatchObject({ word: 'chat', card: words[1] });
  expect(word.entries[0].meanings[0]).toContain('cat');
  expect(dictionary.formsOf('chat')).toContain('chats');
  expect(dictionary.formsOf('parler')).toEqual(expect.arrayContaining(['parle', 'parlons', 'parlé']));
});

/** Words of the lessons that Wiktionary's list doesn't have by themselves. */
const notInDictionary = ['auprès', "être d'accord", 'au'];

const basics = basicsIn(read('basics.txt'));

test.each([
  ['of the deck', lessonsIn(read('lessons.txt')), 999],
  ['of common words', basics.lessons, 200],
])('each lesson %s is whole, short, and about a word that is there', (_, lessons, least) => {
  expect(lessons.size).toBeGreaterThan(least);
  for (const [name, { use, watch, memory, says }] of lessons) {
    expect([name, dictionary.has(name) || notInDictionary.includes(name)]).toEqual([name, true]);
    expect([name, use !== '' && memory !== '' && says.length >= 2]).toEqual([name, true]);
    for (const text of [use, watch, memory]) expect([text, text.length < 125]).toEqual([text, true]);
    for (const { french, literal, english } of says) {
      expect([french, !!literal && !!english && french.length < 60]).toEqual([french, true]);
      expect(french).not.toContain("'");
    }
    // One of the sentences has the word in it, in any of its forms, or the longest word of a phrase.
    const [main] = name.split(/ |(?<=')/).sort((one, other) => other.length - one.length);
    const forms = [main, main.replace(/e$/, "'"), ...dictionary.formsOf(main)].map(bareWord);
    const has = says.some(({ french }) =>
      bareWord(french)
        .split(/[^\p{L}'-]+|(?<=')/u)
        .some((one) => forms.includes(one) || (main.length > 3 && one.startsWith(main.slice(0, -2)))),
    );
    expect([name, has]).toEqual([name, true]);
  }
});

test('our own common words are found by their forms, and never stand twice', () => {
  expect(basics.lessons.size).toBe(basics.words.length);
  const other = lessonsIn(read('lessons.txt'));
  expect([...basics.lessons.keys()].filter((word) => other.has(word))).toEqual([]);
  const found = (...names: string[]) => nameOf(basics.words[placeIn(basics.words, names)] ?? { word: '' });
  expect(found('une')).toBe('un');
  expect(found('aimes', 'aimer')).toBe('aimer');
  expect(found('L’')).toBe('le');
  expect(placeIn(basics.words, ['zut'])).toBe(-1);
  for (const { meaning, isOurs } of basics.words) expect([!!meaning, isOurs]).toEqual([true, true]);
});

test('a word has the signs of how it sounds, by what it is in its sentence, and never a guess', () => {
  const sounds = read('sounds.txt');
  const of = (word: string, kind?: string) => soundOfWord(sounds, word, kind)?.normalize('NFC');
  expect(of('petit')).toBe('pəti');
  expect(of('Haine')).toBe('ɛn');
  expect(of('couvent', 'n')).toBe('kuvɑ̃');
  expect(of('couvent', 'v')).toBe('kuv');
  expect(of('couvent')).toBe(undefined);
  expect(of('rêves')).toBe('ʁɛv');
  expect(of('pas de brol')).toBe(undefined);
  // Only the signs that the lessons explain.
  const all = new Set(sounds.replace(/^[^\t]*\t/gm, '').replace(/[a-z]:/g, ''));
  const known = new Set([...allSigns.join(''), ' ', '\t', '\n']);
  expect([...all].filter((sign) => !known.has(sign))).toEqual([]);
});
