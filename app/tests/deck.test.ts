/** A deck from Anki: which field is what, and which words have a card. */
import { Deck, deckOf, plainField, rolesOf } from '@/domain/deck';
import { Dictionary } from '@/domain/dictionary';
import { merged } from '@/domain/merged';
import { translationOf } from '@/domain/translation';

const names = ['Word', 'IPA', 'Definition', 'Example Sentence', 'Example Translation', 'Word Audio'];
const note = (word: string, meaning: string, line = '', english = '') => ({
  names,
  values: [word, 'x', meaning, line, english, '[sound:a.mp3]'],
});

test('the names of the fields say what they are', () => {
  expect(rolesOf(names)).toEqual({ word: 0, meaning: 2, line: 3, english: 4 });
  expect(rolesOf(['Front', 'Back'])).toEqual({ word: 0, meaning: 1 });
  expect(rolesOf(['A', 'B'])).toEqual({ word: 0, meaning: 1 });
  expect(rolesOf(['Rank', 'French', 'English', 'Sentence', 'Sentence English', 'Sentence Audio'])).toEqual({
    word: 1,
    meaning: 2,
    line: 3,
    english: 4,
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
    deck,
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
});
