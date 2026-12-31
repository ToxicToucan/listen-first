import { sentenceCase, quiet } from '@/domain/capitals';
import { meaningsOf, partsOf } from '@/domain/gloss';
import { phrasesOf } from '@/domain/phrases';
import { withSayings } from '@/domain/sayings';
import { answered, cardsOf, dueNow } from '@/domain/study';
import { placesToMark, sizeFor, translationOf } from '@/domain/translation';
import { linesOf } from '@/domain/text';

/** Marks from pieces of the translation: its words, then the first and last word they came from. */
const marks = (text: string, all: [string, number, number][]) => {
  let from = 0;
  return all.map(([piece, first, last]) => {
    from = text.indexOf(piece, from);
    return { from, to: (from += piece.length), first, last };
  });
};

test('words that land together are one phrase', () => {
  // Tiens, bonjour ! Comment ça va ?
  const text = 'Oh, good morning! How are you?';
  const found = phrasesOf(
    7,
    text,
    marks(text, [
      ['Oh,', 0, 0],
      ['good morning', 1, 1],
      ['How', 3, 3],
      ['are you?', 3, 5],
    ]),
  );
  expect(found.words).toEqual([0, 1, -1, 2, 2, 2, -1]);
  expect(found.pieces.map(({ from, to }) => text.slice(from, to))).toEqual([
    'Oh',
    'good morning',
    'How are you',
  ]);
});

test('what is in two places, or is nearly everything, stays plain', () => {
  const text = 'The cat of the neighbor sleeps';
  const twice = phrasesOf(
    5,
    text,
    marks(text, [
      ['The', 0, 0],
      ['cat', 1, 1],
      ['the', 0, 0],
      ['sleeps', 4, 4],
    ]),
  );
  expect(twice.words).toEqual([-1, 0, -1, -1, 1]);
  expect(phrasesOf(5, text, marks(text, [[text, 0, 4]])).count).toBe(0);
  expect(phrasesOf(2, 'hello', [{ from: 0, to: 5, first: 0, last: 9 }]).count).toBe(0);
});

test('French is cut where it means something', () => {
  const words = (text: string) => partsOf(text).map(({ word }) => word);
  expect(words("J'ai vu l’homme.")).toEqual(["J'", 'ai', 'vu', 'l’', 'homme']);
  expect(words('Où est-il ? Y a-t-il un porte-clés ?')).toEqual([
    'Où',
    'est',
    'il',
    'Y',
    'a',
    'il',
    'un',
    'porte-clés',
  ]);
  expect(words("Aujourd'hui, qu'est-ce que c'est ?")).toEqual([
    "Aujourd'hui",
    "qu'",
    'est',
    'ce',
    'que',
    "c'",
    'est',
  ]);
  expect(meaningsOf('Ça')).toEqual(['that', 'it']);
  expect(meaningsOf('J’')).toEqual(['I']);
  expect(meaningsOf('lampe')).toBeNull();
  expect(meaningsOf('12')).toEqual(['12']);
});

test('capitals become usual letters', () => {
  expect(sentenceCase(quiet("ATTENTION ! ÇA VA ? I'M HERE AND I SEE."))).toBe(
    "Attention ! Ça va ? I'm here and I see.",
  );
});

test('a word is said as asked, with its signs', () => {
  const lines = linesOf(
    [{ text: 'Siobhan waits. "Siobhan’s here," he said. Nobody else.', isHead: false }],
    'a',
  );
  const said = withSayings(lines, [{ word: 'siobhan', say: 'Shivawn' }]);
  expect(said[0].words[0].say).toBe('Shivawn');
  expect(said[1].words[0].say).toMatch(/^"?Shivawn's$/);
  expect(said[2]).toBe(lines[2]);
});

test('a word that was known comes back later, and one that was not at once', () => {
  const word = {
    id: '1',
    word: 'lampe',
    meaning: 'lamp',
    line: 'La <b> lampe.',
    english: '',
    at: 0,
    known: 0,
    due: 0,
  };
  const once = answered(word, true, 0);
  expect(once.due).toBe(86_400_000);
  expect(answered(once, true, 0).due).toBe(3 * 86_400_000);
  expect(answered(once, false, 5)).toMatchObject({ known: 0, due: 5 });
  expect(dueNow([once, word], 10)).toEqual([word]);
  expect(cardsOf([word]).split('\n').at(-1)).toBe('lampe\tlamp\tLa &lt;b> lampe.\t');
});

test('both sides of a translation get the same colors, whichever was written', () => {
  const french = "J'habite à Lyon.";
  const english = 'I live in Lyon.';
  const single = new Map([
    ['habite', 'live'],
    ['lyon', 'lyon'],
  ]);
  const found = translationOf(
    french,
    'fr',
    {
      text: english,
      marks: marks(english, [
        ['I', 0, 0],
        ['live', 1, 1],
        ['in', 2, 2],
        ['Lyon', 3, 3],
      ]),
    },
    single,
  );
  expect(found.words.map(({ meanings }) => meanings[0])).toEqual(['I', 'live', 'to', 'Lyon']);
  const shown = (text: string, pieces: { from: number; to: number; phrase: number }[]) =>
    pieces.map(({ from, to, phrase }) => `${phrase} ${text.slice(from, to)}`);
  expect(shown(french, found.frenchPieces)).toEqual(["0 J'", '1 habite', '2 à', '3 Lyon']);
  expect(shown(english, found.englishPieces)).toEqual(['0 I', '1 live', '2 in', '3 Lyon']);

  expect(placesToMark(english, 'en')).toHaveLength(4);
  const back = translationOf(
    english,
    'en',
    { text: french, marks: marks(french, [["J'habite", 0, 1]]) },
    single,
  );
  expect(shown(back.english, back.englishPieces)).toEqual(['0 I live']);
  expect(back.words.map(({ phrase }) => phrase)).toEqual([0, 0, -1, -1]);
});

test('English is made to fit its bubble', () => {
  expect(sizeFor('Hi', 200, 100, 1.25)).toBe(20);
  const size = sizeFor('The little robot is lost!', 70, 48, 1.25);
  expect(size).toBeGreaterThan(8);
  expect(size).toBeLessThan(13);
});
