/** A deck from Anki: which field is what, and which words have a card. */
import { zipSync } from 'fflate';

import { Deck, deckName, deckOf, isOnCard, mediaNames, plainField, plainName, rolesOf } from '@/domain/deck';
import { Dictionary } from '@/domain/dictionary';
import { addedBy, merged } from '@/domain/merged';
import { entriesIn, entryIn } from '@/domain/zip';
import { translationOf } from '@/domain/translation';

const names = ['Word', 'IPA', 'Definition', 'Example Sentence', 'Example Translation', 'Word Audio'];
const note = (word: string, meaning: string, line = '', english = '') => ({
  names,
  values: [word, 'x', meaning, line, english, '[sound:a.mp3]'],
});

test('the names of the fields say what they are', () => {
  expect(rolesOf(names)).toEqual({
    word: [0],
    signs: [1],
    meaning: [2],
    line: [3],
    english: [4],
    sound: [5],
  });
  expect(rolesOf(['Front', 'Back'])).toEqual({ word: [0], meaning: [1] });
  expect(rolesOf(['A', 'B'])).toEqual({ word: [0], meaning: [1] });
  expect(rolesOf(['Rank', 'French', 'English', 'Sentence', 'Sentence English', 'Sentence Audio'])).toEqual({
    word: [1],
    meaning: [2],
    line: [3],
    english: [4],
    lineSound: [5],
  });
});

test('a field is shown as plain text', () => {
  expect(plainField('<div>Il <b>répète</b> &amp; rit</div>')).toBe('Il répète & rit');
  expect(plainField('to repeat<br>to&nbsp;say again [sound:x.mp3]')).toBe('to repeat\nto say again');
  expect(plainField('{{c1::chat::animal}} &#233;')).toBe('chat é');
});

test('a card is found from any form of its word, and only then is it marked', () => {
  const deck = new Deck(
    deckOf('Sample', [
      note('une histoire', 'story'),
      note('répéter', 'to repeat', 'Tu peux répéter ?', 'Can you repeat that?'),
      note('premier, première', 'first'),
      note('', 'nothing'),
    ]),
  );
  expect(deck.file.words).toHaveLength(3);
  const dictionary = new Dictionary('répète\tv=répéter\nrépéter\tv:to repeat\nsaga\tnf:saga');
  const { words } = translationOf(
    'Première histoire : la saga répète.',
    'fr',
    { text: '', marks: [] },
    new Map(),
    dictionary,
    [deck],
  );
  expect(words.map(({ word, card }) => [word, card?.meaning ?? null])).toEqual([
    ['Première', 'first'],
    ['histoire', 'story'],
    ['la', null],
    ['saga', null],
    ['répète', 'to repeat'],
  ]);
});

test('the deck and the dictionary become one card, and nothing that adds something is lost', () => {
  const entry = (kind: string, meanings: string[]) => ({ base: 'signe', kind, gender: '', meanings });
  const card = merged('sign, signal; to sign', [
    entry('v', ['to sign (put a signature on)', 'to sign (use sign language)', 'to cross oneself']),
    entry('n', ['sign', 'gesture']),
  ]);
  expect(card.lines).toEqual([
    { text: 'sign, signal', added: '' },
    { text: 'to sign', added: ' (put a signature on; use sign language)' },
  ]);
  expect(card.rest.map(({ meanings }) => meanings)).toEqual([['to cross oneself'], ['gesture']]);

  const story = merged('story', [entry('n', ['story, tale', 'history'])]);
  expect(story.lines).toEqual([{ text: 'story', added: ', tale' }]);
  expect(story.rest[0].meanings).toEqual(['history']);
  expect(merged('first', [entry('a', ['first'])]).rest).toEqual([]);
  const textsOf = (meaning: string) => merged(meaning, [entry('n', ['lamp'])]).lines.map(({ text }) => text);
  expect(textsOf('(n.f.) lamp')).toEqual(['lamp']);
  expect(textsOf('(n.f.) lamp\n(v.) to light')).toEqual(['(n.f.) lamp', '(v.) to light']);
});

test('a deck with two definitions, forms, sounds and a picture is read whole', () => {
  const fields = [
    'Sort Index',
    'Front of Card',
    'Word',
    'Definitions 1',
    'Definitions 2',
    'Irregular Forms 1',
    'Example Sentence',
    'Translation',
    'word_audio',
    'sentence_audio',
    'Image',
  ];
  const values = [
    '1',
    'la lampe',
    'lampe',
    '(n.f.) lamp',
    '(n.f.) torch',
    'un lampadaire',
    'La lampe brille.',
    'The lamp shines.',
    '[sound:w.mp3]',
    '[sound:s.mp3]',
    '<img src="lamp one.jpg" />',
  ];
  const file = deckOf('Sample', [{ names: fields, values }]);
  expect(file.words[0]).toEqual({
    word: 'lampe',
    meaning: '(n.f.) lamp\n(n.f.) torch',
    line: 'La lampe brille.',
    english: 'The lamp shines.',
    forms: ['un lampadaire'],
    kinds: ['n'],
    sound: 'w.mp3',
    lineSound: 's.mp3',
    picture: 'lamp one.jpg',
  });
  const deck = new Deck(file);
  expect(deck.find(['lampadaire'])?.word).toBe('lampe');
  expect(isOnCard(file.words[0], 'Lampe')).toBe(true);
  expect(isOnCard(file.words[0], 'lampes')).toBe(false);
  expect(plainName({ ...file.words[0], word: 'une  lampe (n.f.)' })).toBe('une lampe');
  expect(deckName(['Default', 'French\x1fPart 1', 'French\x1fPart 2'])).toBe('French');
  expect(deckName(['One', 'Two'])).toBe(null);
});

test('one file of a ZIP is read without the others, and old and new lists of files are known', async () => {
  const words = new TextEncoder().encode('a lamp '.repeat(50));
  const zip = zipSync({ big: [new Uint8Array(5000), { level: 0 }], packed: words, é: [words, { level: 0 }] });
  let most = 0;
  const read = async (from: number, length: number) => {
    most = Math.max(most, from < 4000 ? length : 0);
    return zip.slice(from, from + length);
  };
  const entries = await entriesIn(async (from, length) => zip.slice(from, from + length), zip.length);
  expect([...entries.keys()]).toEqual(['big', 'packed', 'é']);
  expect(await entryIn(read, entries.get('packed')!)).toEqual(words);
  expect(await entryIn(read, entries.get('é')!)).toEqual(words);
  expect(most).toBeLessThan(100);

  expect(mediaNames(new TextEncoder().encode('{"0":"a.mp3","1":"b.jpg"}')).get('b.jpg')).toBe('1');
  // Two entries, each with a name and a size.
  const list = new Uint8Array([10, 7, 10, 2, 97, 49, 16, 200, 1, 10, 6, 10, 2, 98, 50, 16, 5]);
  expect([...mediaNames(list)]).toEqual([
    ['a1', '0'],
    ['b2', '1'],
  ]);
});

test('a second deck fills the gaps, and only says what the first one does not', () => {
  const fields = ['Rank', 'French', 'Additions', 'English', 'Example', 'Part of Speech', 'Audio', 'IPA'];
  const big = (french: string, more: string, english: string, kind: string, signs = '') => ({
    names: fields,
    values: ['1', french, more, english, 'x y', kind, '[sound:a.mp3], [sound:b.mp3]', signs],
  });
  const first = new Deck(
    deckOf('First', [note('être', '(v.) to be'), note('porter', '(v.) to carry, to wear')]),
  );
  const second = new Deck(
    deckOf('Second', [
      big('un est', '', 'east', 'n'),
      big('porter', '', 'to wear, carry, bring', 'v'),
      big('une porte', '', 'door', 'n', '[pɔʀt]'),
      big('mon', '+ ma, mes', 'my', 'det', '[mɔ\u0342, me]'),
      big('un/une enfant', '', 'child', 'nm, nf', '[ɑ\u0342fɑ\u0342]'),
      big('un livre', 'nm: book; nf: pound', 'book', 'n', '[?]'),
      big('un', '', 'a, one', 'det'),
    ]),
  );
  const [, , porte, mon, enfant, livre] = second.file.words;
  expect(mon).toMatchObject({ forms: ['ma, mes'], kinds: ['other'], signs: 'mɔ\u0303', sound: 'a.mp3' });
  expect(porte.signs).toBe('pɔʁt');
  expect(livre).toMatchObject({ meaning: '(n.m.) book\n(n.f.) pound', forms: [] });
  expect(livre.signs).toBeUndefined();
  expect(second.find(['enfant'])).toBe(enfant);

  const dictionary = new Dictionary(
    'est\tnm:east\tv=être\nporte\tnf:door\tv=porter\nporter\tv:to carry\nêtre\tv:to be\nenfant\tnb:child',
  );
  const { words } = translationOf(
    'Mon enfant porte la porte, qui est là.',
    'fr',
    { text: '', marks: [] },
    new Map(),
    dictionary,
    [first, second],
  );
  const cards = words.map(({ word, card, more, line }) => [word, card?.word, more.length, line]);
  expect(cards.filter(([, card]) => card)).toEqual([
    ['Mon', 'mon', 0, 1],
    ['enfant', 'un/une enfant', 0, 1],
    ['porte', 'porter', 1, 0],
    ['porte', 'une porte', 0, 1],
    // The second deck has "east", which isn't meant here.
    ['est', 'être', 0, 0],
  ]);
  // Without a line for the first deck, a word in both has the line of the second.
  const plain = new Deck({ ...first.file, isPlain: true });
  const { words: others } = translationOf(
    'Mon enfant porte la porte, qui est là.',
    'fr',
    { text: '', marks: [] },
    new Map(),
    dictionary,
    [plain, second],
  );
  expect(others.filter(({ card }) => card).map(({ line }) => line)).toEqual([1, 1, 1, 1, null]);
  expect(addedBy('to wear, carry, bring', '(v.) to carry, to wear')).toEqual(['bring']);
  expect(addedBy('my', 'my')).toEqual([]);
});
