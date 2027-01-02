/** The French course: nothing is used before it was taught, and every French word is a real one of the right group. */

import { readFileSync } from 'fs';
import { join } from 'path';

import { allLessons, course, lessonAfter, levels } from '@/domain/course';
import { joined, type Lesson, type Part, type Unit } from '@/domain/course/build';
import { newIn, stories } from '@/domain/course/stories';
import { segmentsOf, spokenOf } from '@/domain/course/spoken';
import { Dictionary } from '@/domain/dictionary';
import { allSigns, plainSpelling } from '@/domain/sound';

const dictionary = new Dictionary(readFileSync(join(__dirname, '../assets/french/words.txt'), 'utf8'));
const names =
  /^(?:marie|léo|nina|paris|france|canada|états-unis|noël|minuit|mamie|jeanne|paul|léa|canadien|métro|espagne)$/;
/** Right, but the dictionary has no entry of its own for them. */
const unlisted =
  /^(?:vieil|aujourd’hui|quelqu’un|férié|finissiez|prépariez|réduisions|pleuvrait|arrosait|jaunie|va-t’|chef-d’|dispo|huitante|essencerie|jusqu’|c’est-à-dire|(?:[ts]ien|[nv]ôtre)s?)$/;
/** It only has these as a form of the man. */
const onlyForms = /^(?:cousine|voisine|plus|meilleure|citoyenne|chercheuse|avocate)$/;
/** Single letters, which are said as the sound they stand for, and what “à le” became. */
const sounds = /^(?:[éèêçu]|in|ain|aux?)$/;
/** "J’ai" is j’ and ai, and "est-ce" is est and ce. */
const wordsIn = (french: string) =>
  french
    .toLowerCase()
    .replace(/états-unis/g, 'étatsunis')
    .replace(/(?<!aujourd|quelqu|(?<!\p{L})c(?=’est-à-dire))’/gu, '’ ')
    .replace(/-t-(?=(?:il|elle))/g, ' ')
    .replace(/-(?=(?:vous|ce|ci|là|moi|toi|le|lui|y|il|elle)(?!\p{L}))/gu, ' ')
    .match(/aujourd’hui|quelqu’un|c’est-à-dire|[\p{L}]+(?:-\p{L}+)*’?/gu)!
    .map((word) => word.replace('étatsunis', 'états-unis'));
const frenchIn = (part: Part): string[] =>
  part.kind === 'said'
    ? [joined(part.pieces.map(({ fr }) => fr))]
    : part.kind === 'story'
      ? part.lines
      : part.kind === 'words'
        ? part.rows.map(({ fr }) => fr)
        : [...part.text.matchAll(/\*([^*]+)\*/g)].map(([, one]) => one).filter((one) => !one.startsWith('-'));
/** What a cut word was. */
const whole: Record<string, string> = {
  'l’': 'le',
  'd’': 'de',
  'j’': 'je',
  'n’': 'ne',
  'qu’': 'que',
  'c’': 'ce',
  's’': 'se',
  'm’': 'me',
  't’': 'te',
};
const plain = (word: string) => whole[word] ?? word;
/** Shapes that follow a rule of the first lessons: one more, a she, and the shapes of a verb on -er. */
const bases = (word: string) => [
  word,
  word.replace(/[sx]$/, ''),
  word.replace(/t$/, 's'),
  word.replace(/es?$/, ''),
  word.replace(/(?:es?|ez|ée?s?|ons|ai[st]|aient)$/, 'er'),
];

type Any = Lesson & { after?: Unit };
/** Each story stands after the last lesson of its unit. */
const withStories: Any[] = allLessons.flatMap((lesson): Any[] => [
  lesson,
  ...stories.filter(({ after }) => after.lessons.at(-1) === lesson),
]);

test('every level has stories, each with few new words', () => {
  expect(withStories).toHaveLength(allLessons.length + stories.length);
  expect(new Set(stories.map(({ id }) => id)).size).toBe(stories.length);
  for (const { units } of levels)
    expect(stories.filter(({ after }) => units.includes(after)).length).toBeGreaterThan(3);
  for (const tale of stories) expect([tale.id, newIn(tale) <= 4]).toEqual([tale.id, true]);
});

test('every lesson has an id of its own, and they follow each other', () => {
  expect(new Set(allLessons.map(({ id }) => id)).size).toBe(allLessons.length);
  expect(lessonAfter(allLessons[0])).toBe(allLessons[1]);
  expect(lessonAfter(allLessons.at(-1)!)).toBeNull();
  for (const unit of course) expect(unit.lessons.length).toBeGreaterThan(2);
});

test('a sentence only has words that were taught before it, or in its lesson', () => {
  const known = new Set<string>();
  const own = new Set<string>();
  const early: string[] = [];
  for (const { id, parts, after } of withStories) {
    // A story only has its own new words on top of the lessons.
    const teach = after ? own : known;
    own.clear();
    for (const part of parts)
      if (part.kind !== 'said' && part.kind !== 'story')
        frenchIn(part)
          .flatMap(wordsIn)
          .forEach((word) => teach.add(plain(word)));
    for (const part of parts)
      if (part.kind === 'said')
        for (const word of frenchIn(part).flatMap(wordsIn))
          if (!bases(plain(word)).some((one) => known.has(one) || own.has(one)) && !names.test(word))
            early.push(`${id}: ${word}`);
  }
  expect(early).toEqual([]);
});

test('every French word is in the dictionary', () => {
  const odd = new Set<string>();
  for (const { id, parts } of withStories)
    for (const word of parts.flatMap(frenchIn).flatMap(wordsIn))
      if (
        !names.test(word) &&
        !unlisted.test(word) &&
        !dictionary.has(plain(word)) &&
        !sounds.test(word) &&
        !dictionary.has(word)
      )
        odd.add(`${id}: ${word}`);
  expect([...odd]).toEqual([]);
});

test('the small word before a thing has the right group', () => {
  const wrong = new Set<string>();
  const group: Record<string, string> = {
    un: 'm',
    le: 'm',
    ce: 'm',
    cet: 'm',
    une: 'f',
    la: 'f',
    cette: 'f',
    ma: 'f',
    ta: 'f',
    sa: 'f',
  };
  for (const { id, parts } of withStories)
    for (const french of parts.flatMap(frenchIn)) {
      const all = wordsIn(french);
      all.forEach((word, at) => {
        const genders = dictionary
          .of(all[at + 1] ?? '')
          .filter(({ kind }) => kind === 'n')
          .map(({ gender }) => gender);
        if (
          group[word] &&
          !/^(?:me|te|nous|vous)$/.test(all[at - 1] ?? '') &&
          !onlyForms.test(all[at + 1] ?? '') &&
          genders.length > 0 &&
          !genders.some((one) => one === group[word] || one === 'b' || !one)
        )
          wrong.add(`${id}: ${word} ${all[at + 1]} (${french})`);
      });
    }
  expect([...wrong]).toEqual([]);
});

test('every lesson explains something, and has a line to remember it', () => {
  for (const { id, parts, about } of allLessons) {
    const kinds = parts.map(({ kind }) => kind);
    expect([
      id,
      kinds.includes('remember'),
      kinds.includes('why') || kinds.includes('text'),
      about !== '',
    ]).toEqual([id, true, true, true]);
    for (const part of parts)
      if ('text' in part) expect([id, (part.text.match(/\*/g) ?? []).length % 2]).toEqual([id, 0]);
  }
});

test('a lesson is heard in the order of the page, French in French', () => {
  for (const lesson of withStories) {
    const all = spokenOf(lesson);
    expect(all.map(({ part }) => part)).toEqual([...all.map(({ part }) => part)].sort((a, b) => a - b));
    // Every part is heard, and what is lit is what is said.
    expect(new Set(all.map(({ part }) => part)).size).toBe(lesson.parts.length);
    for (const { line, part, row, side, start } of all) {
      const shown = lesson.parts[part];
      const text =
        shown.kind === 'said'
          ? joined(shown.pieces.map((one) => (side === 'french' ? one.fr : one.en)))
          : shown.kind === 'words'
            ? shown.rows[row][side === 'french' ? 'fr' : 'en']
            : shown.kind === 'story'
              ? shown.lines[row]
              : shown.text.replaceAll('*', '');
      if (shown.kind === 'said' && side === 'english') expect(shown.english).toContain(line.text);
      else if (side) expect(text.slice(start, start + line.text.length)).toBe(line.text);
      if (side === 'french') expect(line.language).toBe('fr');
    }
  }
});

/** "bɔ̃" is b and ɔ̃. */
const signsIn = (text: string) => text.replace(/[\s…]/g, '').match(/.\u0303?/gu) ?? [];
test('every sign for a sound is one of ours, and is heard in a word', () => {
  const heard = new Set<string>();
  const odd: string[] = [];
  for (const { id, parts } of allLessons)
    for (const part of parts) {
      const rows = part.kind === 'words' ? part.rows : [];
      rows.flatMap(({ signs }) => signsIn(signs ?? '')).forEach((one) => heard.add(one));
      const inText = (text: string) =>
        segmentsOf(text)
          .filter(({ isSigns }) => isSigns)
          .flatMap((one) => signsIn(one.text.slice(1, -1)));
      const shown = [
        ...rows.flatMap(({ signs, note = '' }) => [...signsIn(signs ?? ''), ...inText(note)]),
        ...('text' in part ? inText(part.text) : []),
      ];
      odd.push(...shown.filter((one) => !allSigns.includes(one)).map((one) => `${id}: ${one}`));
    }
  expect(odd).toEqual([]);
  // The dark a has no word of its own, because most people don't say it any more.
  expect(allSigns.filter((one) => !heard.has(one))).toEqual(['ɑ']);
});

test('the sound of every word in a list is known', () => {
  const rows = withStories.flatMap(({ parts }) =>
    parts.flatMap((part) => (part.kind === 'words' ? part.rows : [])),
  );
  expect(rows.filter(({ signs }) => !signs).map(({ fr }) => fr)).toEqual([]);
});

test.each([
  ['pəti', 'puh-tee'],
  ['ɡʁɑ̃', 'grahⁿ'],
  ['bɔ̃ʒuʁ', 'bohⁿ-zhoor'],
  ['bɔn nɥi', 'bonn nwee'],
  ['tʁavaje', 'trah-vah-yay'],
  ['lez ami', 'layz ah-mee'],
  ['lezami', 'lay-zah-mee'],
  ['yn mɔ̃taɲ', 'ün mohⁿ-tahnyuh'],
  ['lə fis', 'luh feess'],
  ['aksjɔ̃', 'ahk-syohⁿ'],
  ['yn fij', 'ün feey'],
])('/%s/ is spelled %s', (signs, plain) => expect(plainSpelling(signs)).toBe(plain));

test('signs are seen and not said', () => {
  expect(segmentsOf('It is *tu*: /ty/.').map(({ text, isSigns }) => [text, isSigns])).toEqual([
    ['It is ', false],
    ['tu', false],
    [': ', false],
    ['/ty/', true],
    ['.', false],
  ]);
  for (const lesson of allLessons)
    expect(spokenOf(lesson).filter(({ line }) => /[/ɛɔʁʃʒɲ]/.test(line.text))).toEqual([]);
});

test('a text is cut where the language changes', () => {
  expect(segmentsOf('So *bon* is good.').map(({ text, language, start }) => [text, language, start])).toEqual(
    [
      ['So ', 'en', 0],
      ['bon', 'fr', 3],
      [' is good.', 'en', 6],
    ],
  );
});
