import { languageOf } from '@/domain/language';
import { linesOf, paragraphsOf, sentencesOf, speechOf, wordsOf } from '@/domain/text';

test.each([
  ['Le chat dort sur la table.', 'fr'],
  ['Bonjour !', 'fr'],
  ['C’est l’été.', 'fr'],
  ['Où est la gare ?', 'fr'],
  ['MAIS OÙ EST-IL PASSÉ ?', 'fr'],
  ['WHERE ARE YOU?', 'en'],
  ['The cat sleeps on the table.', 'en'],
  ['We met at a café in Paris.', 'en'],
  ['Thanks!', 'en'],
  ['She said that les amis de Marie were late for the train.', 'en'],
] as const)('%s is in %s', (text, language) => {
  expect(languageOf(text, language === 'fr' ? 'en' : 'fr')).toBe(language);
});

test('a few words that could be either stay in the language around them', () => {
  for (const text of ['Orla Finch, 1952.', 'Table 3', 'Paris']) {
    expect(languageOf(text, 'fr')).toBe('fr');
    expect(languageOf(text, 'en')).toBe('en');
  }
});

test('a lesson has a voice for each sentence', () => {
  const lines = linesOf(
    paragraphsOf(
      'This is how you ask for the way.\nOù est la gare, s’il vous plaît ?\nIt means “where is the station”.',
    ),
    'a',
  );
  expect(lines.map(({ language }) => language)).toEqual(['en', 'fr', 'en']);
});

test('French keeps its prices and marks, because its voice knows them', () => {
  const said = (text: string) => speechOf(wordsOf(text, 'fr')).text;
  expect(said('Il coûte 3,50 € avec 25 % de remise.')).toBe('Il coûte 3,50 € avec 25 % de remise.');
  expect(said('Tu viens ? Oui : demain !')).toBe('Tu viens? Oui: demain!');
  expect(speechOf(wordsOf('Tea & cake = joy')).text).toBe('Tea and cake equals joy');
});

test('sentences end at French marks too', () => {
  expect(sentencesOf('« Tu viens ? » demande Luc. Il attend ! « Oui. » Elle part.')).toEqual([
    '« Tu viens ? » demande Luc.',
    'Il attend !',
    '« Oui. »',
    'Elle part.',
  ]);
});
