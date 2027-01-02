import { readFileSync } from 'fs';

import type { DeckWord } from '@/domain/deck';
import { Dictionary } from '@/domain/dictionary';
import { baseIn, marksOf, shareKnown, usefulFirst, wordsOn } from '@/domain/known';
import { askedOf, fromDeck, fromKept, fromText, inTurn, turnsOf, type Phrase } from '@/domain/say-first';
import { cardsOf, type StudyWord } from '@/domain/study';
import { linesOf, paragraphsOf } from '@/domain/text';

const dictionary = new Dictionary(readFileSync('assets/french/words.txt', 'utf8'));
const kept = (word: string, meaning: string, more: Partial<StudyWord> = {}): StudyWord => ({
  id: word,
  word,
  meaning,
  line: `Voilà ${word}.`,
  english: `Here is ${meaning}.`,
  at: 0,
  known: 0,
  due: 0,
  ...more,
});
const card = (word: string, meaning: string): DeckWord => ({
  word,
  meaning,
  line: '',
  english: '',
  forms: [],
});

describe('what is asked', () => {
  test('one or two meanings, without what is in brackets', () => {
    expect(askedOf('to eat (food), to have a meal; to dine')).toBe('to eat, to have a meal');
    expect(askedOf('1. lamp\n2. light')).toBe('lamp');
  });

  test('a kept word is asked in its base form, and a known one never', () => {
    const words = [
      kept('mange', 'to eat, to have a meal', { due: 2 }),
      kept('lampes', 'lamp, light', { due: 1 }),
      kept('vent', 'wind', { isKnown: true }),
    ];
    expect(fromKept(words, 'words', dictionary).map(({ french }) => french)).toEqual(['lampe', 'manger']);
    expect(fromKept(words, 'sentences', dictionary)[1]).toMatchObject({
      english: 'Here is to eat, to have a meal.',
      french: 'Voilà mange.',
    });
  });

  test('a deck goes on from the last new word, with two that are learned between new ones', () => {
    const words = ['un', 'deux', 'trois', 'quatre', 'cinq', 'six'].map((word) =>
      card(word, `in English ${word}`),
    );
    const markOf = ({ word }: DeckWord) =>
      word === 'deux' ? 'known' : ['cinq', 'six'].includes(word) ? 'learning' : 'new';
    const said = (last?: string) => fromDeck(words, 'words', markOf, last).map(({ french }) => french);
    expect(said()).toEqual(['cinq', 'six', 'un', 'trois', 'quatre']);
    expect(said('trois')).toEqual(['cinq', 'six', 'trois', 'quatre', 'un']);
  });

  test('a text keeps its order, without what is too long to keep in mind', () => {
    const lines = linesOf(paragraphsOf(`Il pleut. ${'Le vent se lève et la lampe '.repeat(6)}. Bon.`), 'a');
    expect(fromText(lines, () => false).map(({ line }) => line?.text)).toEqual(
      lines.filter(({ text }) => text.length <= 110).map(({ text }) => text),
    );
  });
});

describe('the order', () => {
  const phrase = (french: string, isLearning = false): Phrase => ({ english: french, french, isLearning });
  test('what is learned comes again after four others and once more, never twice in a row', () => {
    const all = [phrase('a', true), ...[...'bcdefghijklmn'].map((one) => phrase(one))];
    expect(
      inTurn(all)
        .map(({ french }) => french)
        .join(''),
    ).toBe('abcdaefghijkalmn');
    expect(inTurn([phrase('a', true)]).map(({ french }) => french)).toEqual(['a']);
    const two = inTurn([phrase('a', true), phrase('b', true)]).map(({ french }) => french);
    expect(two.every((one, at) => one !== two[at + 1])).toBe(true);
    expect(two.length).toBeGreaterThan(3);
  });

  test('the pause is long enough to say it, and longer when more time is asked for', () => {
    const one = { english: 'The wind is rising.', french: 'Le vent se lève.', isLearning: false };
    const [ask, answer] = turnsOf(one, { wait: 'usual', isTwice: false });
    expect([ask.language, answer.language]).toEqual(['en', 'fr']);
    const restOf = (wait: 'short' | 'usual' | 'long') => turnsOf(one, { wait, isTwice: false })[0].rest;
    expect(restOf('short')).toBeGreaterThan(one.french.length / 15);
    expect(restOf('usual')).toBeGreaterThan(restOf('short'));
    expect(restOf('long')).toBeGreaterThan(restOf('usual'));
    expect(turnsOf(one, { wait: 'usual', isTwice: true }).map(({ text }) => text)).toEqual([
      one.english,
      one.french,
      one.french,
    ]);
  });
});

describe('new, learning and known', () => {
  test('a word that was kept before its base was written down finds it by its meaning', () => {
    expect(baseIn(kept('suis', 'to follow'), dictionary)).toBe('suivre');
    expect(baseIn(kept('suis', 'to be'), dictionary)).toBe('être');
    expect(baseIn(kept('mange', 'something else'), dictionary)).toBe('manger');
  });

  test('a page counts every form of a known word, and no names or numbers', () => {
    const marks = marksOf([kept('être', 'to be', { isKnown: true }), kept('lampe', 'lamp')], dictionary);
    const found = wordsOn(
      ['Je suis Orla.', "C'est la lampe de Paris, et 31 lampes sont là."],
      dictionary,
      marks,
    );
    const of = (base: string) => found.words.find((one) => one.base === base);
    expect(of('être')).toMatchObject({ times: 3, mark: 'known' });
    expect(of('lampe')).toMatchObject({ times: 2, mark: 'learning' });
    expect(of('le')).toMatchObject({ times: 1, mark: 'new' });
    expect(found.words.some(({ base }) => /paris|orla|31/i.test(base))).toBe(false);
    expect([found.known, found.learning]).toEqual([3, 2]);
    expect(shareKnown(found)).toBe(Math.floor((3 / found.all) * 100));
  });
});

describe('a whole sentence that was kept', () => {
  const sentence = kept('Il fait beau.', 'The weather is nice.', {
    isSentence: true,
    line: 'Il fait beau.',
    english: 'The weather is nice.',
  });
  const words = [kept('beau', 'handsome'), sentence];
  test('is asked with the sentences and never with the words', () => {
    expect(fromKept(words, 'words', dictionary).map(({ french }) => french)).toEqual(['beau']);
    expect(fromKept(words, 'sentences', dictionary).map(({ french }) => french)).toContain('Il fait beau.');
  });
  test('marks no word as learned', () => {
    expect([...marksOf(words, dictionary).keys()]).toEqual(['beau']);
  });
  test('is only the front of its card in Anki', () => {
    expect(cardsOf([sentence]).split('\n').at(-1)).toBe('Il fait beau.\tThe weather is nice.\t\t');
  });
});

test('the words worth learning first are said most, and then common anywhere', () => {
  const word = (base: string, times: number) => ({ base, meaning: '', times, mark: 'new' as const });
  const ranks = new Map([
    ['pain', 500],
    ['dire', 20],
  ]);
  const found = usefulFirst([word('navet', 1), word('pain', 1), word('dire', 1), word('loup', 3)], (base) =>
    ranks.get(base),
  );
  expect(found.map(({ base }) => base)).toEqual(['loup', 'dire', 'pain', 'navet']);
});
