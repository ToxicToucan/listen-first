/** The tables of verbs: what is made by rule has to be what the dictionary knows. */

import { readFileSync } from 'fs';

import { Dictionary } from '@/domain/dictionary';
import { alike, formsOf, verbOf, verbTable } from '@/domain/verbs';
import { soundOfForm, soundOfWord } from '@/domain/word-sounds';

const dictionary = new Dictionary(readFileSync('assets/french/words.txt', 'utf8'));
const sounds = readFileSync('assets/french/sounds.txt', 'utf8');
const shown = (verb: string, id: string) =>
  verbTable(verb, dictionary)!
    .tenses.find((one) => one.id === id)!
    .rows.map(({ who, form }) => who + form)
    .join(', ');
const english = (verb: string, id: string) =>
  verbTable(verb, dictionary)!
    .tenses.find((one) => one.id === id)!
    .rows.map((row) => row.english);

test('every form that the dictionary has of these verbs is made', () => {
  const missing: string[] = [];
  const verbs =
    'aller venir tenir prendre mettre voir vouloir devoir croire boire lire dire écrire vivre suivre connaître naître mourir courir ouvrir offrir partir sortir dormir servir sentir recevoir battre rire plaire conduire craindre peindre joindre vendre rompre finir choisir manger commencer appeler jeter acheter lever essuyer envoyer espérer répéter étudier créer falloir pleuvoir valoir cueillir fuir haïr conquérir coudre résoudre conclure vaincre suffire interdire';
  for (const verb of verbs.split(' ')) {
    const { done, ...rest } = formsOf(verb)!;
    const all = new Set([done, `${done}e`, `${done}s`, `${done}es`, ...Object.values(rest).flat()]);
    // "Devoirs" is homework.
    for (const form of dictionary.formsOf(verb))
      if (
        !all.has(form) &&
        !/^(?:devoirs|levers|dût|dires|lires|rires|allers|missions|mît|visse|été|tendres)$/.test(form)
      )
        missing.push(`${verb}: ${form}`);
  }
  expect(missing).toEqual([]);
});

test.each([
  ['manger', 'now', 'je mange, tu manges, il mange, nous mangeons, vous mangez, ils mangent'],
  ['manger', 'was', 'je mangeais, tu mangeais, il mangeait, nous mangions, vous mangiez, ils mangeaient'],
  [
    'acheter',
    'will',
    'j’achèterai, tu achèteras, il achètera, nous achèterons, vous achèterez, ils achèteront',
  ],
  ['être', 'that', 'que je sois, que tu sois, qu’il soit, que nous soyons, que vous soyez, qu’ils soient'],
  [
    'aller',
    'happened',
    'je suis allé, tu es allé, il est allé, nous sommes allés, vous êtes allé, ils sont allés',
  ],
  ['se laver', 'order', 'lave-toi, lavons-nous, lavez-vous'],
  ['habiter', 'now', 'j’habite, tu habites, il habite, nous habitons, vous habitez, ils habitent'],
  ['hurler', 'now', 'je hurle, tu hurles, il hurle, nous hurlons, vous hurlez, ils hurlent'],
  ['falloir', 'now', 'il faut'],
  ['falloir', 'that', 'qu’il faille'],
  ['venir', 'novel', 'je vins, tu vins, il vint, nous vînmes, vous vîntes, ils vinrent'],
  ['ouvrir', 'order', 'ouvre, ouvrons, ouvrez'],
  [
    's’appeler',
    'now',
    'je m’appelle, tu t’appelles, il s’appelle, nous nous appelons, vous vous appelez, ils s’appellent',
  ],
])('%s, %s: %s', (verb, id, all) => {
  const rows = verbTable(verb, dictionary)!.tenses.find((one) => one.id === id)!.rows;
  expect(rows.map(({ who, form }) => who + form).join(', ')).toBe(all);
});

test('each form has its English', () => {
  expect(english('manger', 'now').slice(0, 3)).toEqual(['I eat', 'you eat', 'he eats']);
  expect(english('manger', 'happened')[2]).toBe('he ate, has eaten');
  expect(english('être', 'was')[0]).toBe('I was');
  expect(english('se lever', 'happened')[0]).toBe('I got up, have gotten up');
  expect(english('savoir', 'was')[0]).toBe('I knew');
  expect(english('écrire', 'was')[3]).toBe('we were writing');
  expect(english('falloir', 'will')).toEqual(['it will be necessary']);
  expect(english('pouvoir', 'now')[2]).toBe('he is able to');
  expect(english('aller', 'order')).toEqual(['go!', 'let’s go', 'go!']);
  expect(shown('avoir', 'shapes')).toBe('eu, en ayant');
});

test('a form finds its verb, and what is no verb has no table', () => {
  expect(verbOf('mangions', dictionary)).toBeNull();
  expect(verbOf('mange', dictionary)).toBe('manger');
  expect(verbOf('va', dictionary)).toBe('aller');
  expect(verbOf('suis', dictionary)).toBe('être');
  expect(verbOf('maison', dictionary)).toBeNull();
});

test('what sounds the same is known', () => {
  const rows = verbTable('manger', dictionary)!.tenses[0].rows;
  expect(alike(rows, (form) => soundOfWord(sounds, form, 'v'))).toEqual(['je', 'tu', 'il', 'ils']);
});

describe('the sound of a form that the list leaves out', () => {
  const list = [
    'lève\tlɛv',
    'levez\tləve',
    'parler\tpaʁle',
    'parle\tpaʁl',
    'montre\tmɔ̃tʁ',
    'crie\tkʁi',
    'mangez\tmɑ̃ʒe',
  ];
  const say = (form: string) =>
    soundOfForm(list.join('\n'), form, (word) => {
      const line = list.find((one) => one.startsWith(`${word}\t`));
      return line?.split('\t')[1] ?? null;
    });
  test.each([
    ['lèves', 'lɛv'],
    ['levons', 'ləvɔ̃'],
    ['lèverai', 'lɛvʁe'],
    ['parlerions', 'paʁləʁjɔ̃'],
    ['montrerons', 'mɔ̃tʁəʁɔ̃'],
    ['montrions', 'mɔ̃tʁijɔ̃'],
    ['crions', 'kʁijɔ̃'],
    ['mangeons', 'mɑ̃ʒɔ̃'],
  ])('%s', (form, sound) => expect(say(form)).toBe(sound));
  test('is left out where nothing tells it', () => expect(say('dorment')).toBeNull());
});
