import { readFileSync } from 'fs';
import { join } from 'path';

import { listed } from '@/domain/browse';
import { deckOf } from '@/domain/deck';
import { bareWord, Dictionary } from '@/domain/dictionary';
import { lessonsIn } from '@/domain/lessons';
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
const notInDictionary = ['auprès', "être d'accord"];

test('each lesson is whole, short, and about a word that is there', () => {
  const lessons = lessonsIn(read('lessons.txt'));
  expect(lessons.size).toBeGreaterThan(999);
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
