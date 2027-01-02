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

test('a short French text by itself is French', () => {
  for (const text of ['Orla remonte son horloge chaque soir.', 'Le soleil brille.', 'Chaque matin'])
    expect(languageOf(text)).toBe('fr');
  for (const text of ['La Paz weather', 'Plus size fashion.', 'Table 3']) expect(languageOf(text)).toBe('en');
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

it.each([
  [
    "Ajoutez 1 c. à soupe d'huile et 2 c. à café de sel.",
    "Ajoutez une cuillères à soupe d'huile et 2 cuillères à café de sel.",
  ],
  ['Il mesure 1m80 et court 12 s.', 'Il mesure un mètre 80 et court 12 secondes.'],
  ['Ctrl+C dans notes.txt pour 12 €/mois', 'contrôle C dans notes point txt pour 12 euros par mois.'],
  ['Au XVIIIe siècle, le IIIe, Louis XIII. Nooon !', 'Au 18e siècle, le 3e, Louis 13. Non!'],
  [
    'À −38,9 °C, 50 m3/s et 12 hab./km² et/ou 3 km2',
    'À moins 38,9 °C, 50 mètres cubes par seconde et 12 habitants par kilomètre carré et ou 3 kilomètres carrés.',
  ],
  ['246 habitants/km² là', '246 habitants par kilomètre carré là'],
  ["OÙ EST L'EAU DANS LE CHÂTEAU DE LOUIS XVIII ?", "où est l'eau dans le château de louis 18?"],
  ['LA RATP ET LA SNCF EN GRÈVE', 'la RATP et la SNCF en grève'],
  ['Ex. : St-Malo, le 2nd tour, max. 30', 'exemple: Saint Malo, le second tour, maximum 30'],
  ['Les 3/4 dans C:\\Mes\\Jeux', 'Les trois quarts dans C, Mes, Jeux'],
])('says "%s"', (written, said) => {
  expect(speechOf(wordsOf(written, 'fr')).text).toBe(said);
});

it('takes a short French line for French', () => {
  expect(linesOf(paragraphsOf('Faites cuire 20 min à 180 °C.'), 'a')[0].language).toBe('fr');
  expect(linesOf(paragraphsOf('Le Monde is a newspaper.'), 'a')[0].language ?? 'en').toBe('en');
});

it('gives both sides of a list of words their own voice', () => {
  const lines = linesOf(
    paragraphsOf('le chat — the cat\n\nles enfants = the children\n\nHe left — and the cat stayed.'),
    'a',
  );
  expect(lines.map(({ language, words }) => `${language}: ${speechOf(words).text}`)).toEqual([
    'fr: le chat',
    'en: the cat',
    'fr: les enfants',
    'en: the children',
    'en: He left — and the cat stayed.',
  ]);
  expect(lines[0].text).toBe('le chat —');
  expect(speechOf(wordsOf('le chien (m.), la maison (f.), beau / belle', 'fr')).text).toBe(
    'le chien (masculin, la maison (féminin, beau, belle',
  );
});
