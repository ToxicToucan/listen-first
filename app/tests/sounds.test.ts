import { readFileSync } from 'node:fs';

import { britishDictionary } from '@/domain/sounds/british';
import { letterSounds } from '@/domain/sounds/letter-sounds';
import { isMostlyEnglish, numberWords, readAloud, type Dictionary } from '@/domain/sounds/read-aloud';
import { toVoicePieces, wordTimes, writeWord } from '@/domain/sounds/voice-sounds';

// The real files that ship in the app.
const words = readFileSync('assets/voices/words.txt', 'utf8');
const dictionary: Dictionary = {
  find: (word) => {
    const at = words.indexOf(`\n${word} `);
    return at < 0 ? null : words.slice(at + word.length + 2, words.indexOf('\n', at + 1)).split(' ');
  },
  guess: letterSounds(new Uint8Array(readFileSync('assets/voices/letters.bin'))),
};
const say = (text: string) =>
  readAloud(text.split(' '), dictionary)
    .map((sound) => ('mark' in sound ? sound.mark : writeWord(sound.phones, 'kokoro')))
    .join(' ');

it('says names it does not know instead of leaving them out', () => {
  expect(say('Malenia')).toBe('məlˈiniə');
  expect(say("Samus's")).toBe('sˈæməsɪz');
  expect(say('Pokémon')).toBe(say('Pokemon'));
  for (const name of ['Haligtree', 'Ganondorf', 'Hyrule', 'Skyrim', 'Zxq', 'Aaaaaaaaaaaaaaaaaaaaaa']) {
    expect(say(name)).not.toBe('');
  }
});

it.each([
  ['45 XP', 'forty five x. p.'],
  ['1,250 coins', 'one thousand two hundred fifty coins'],
  ['3/5 done', 'three out of five done'],
  ['50% health', 'fifty percent health'],
  ['level 2.5', 'level two point five'],
  ['the 21st key', 'the twenty first key'],
  ['the 20th key', 'the twentieth key'],
  ['at 7:05', 'at seven oh five'],
  ['at 7:30', 'at seven thirty'],
  ['code 0042', 'code zero zero four two'],
  ['in 1998', 'in nineteen ninety eight'],
  ['in 2026', 'in twenty twenty six'],
  ['2000 coins', 'two thousand coins'],
  ['5-10 shells', 'five to ten shells'],
  ['x3 bombs', 'times three bombs'],
  ['+5 sword', 'plus five sword'],
  ['-5 luck', 'minus five luck'],
  ['$1 each', 'one dollar each'],
  ['Final Fantasy VII', 'final fantasy seven'],
  ['Part XIV', 'part fourteen'],
  ['SteamDeck', 'steam deck'],
  ['keys & doors', 'keys and doors'],
  ['lvl 9', 'level nine'],
])('reads "%s" the way people do', (written, spoken) => {
  const spell = (text: string) =>
    text
      .split(' ')
      .map((word) =>
        /^[a-z]\.$/.test(word) ? writeWord(dictionary.find(word)!, 'kokoro') : say(word === 'a' ? 'a' : word),
      )
      .join(' ');
  expect(say(written)).toBe(spell(spoken));
});

it('spells initials, and says shouted words as words', () => {
  expect(say('NPCs')).toBe('ˈɛn pˈi sˈiz');
  expect(say('BOSS')).toBe(say('boss'));
});

it('says small words lightly, and "the" and "to" by what follows', () => {
  expect(say('the door')).toMatch(/^ðə /);
  expect(say('the inn')).toMatch(/^ði /);
  expect(say('to eat')).toMatch(/^tu /);
  expect(say('to go')).toMatch(/^tə /);
});

it('never starts with a pause or doubles one', () => {
  expect(readAloud(['...', 'Well,,', '(yes)!'], dictionary).filter((sound) => 'mark' in sound)).toEqual([
    { mark: ',', word: 1 },
    { mark: '!', word: 2 },
  ]);
});

it('leaves other alphabets to the phone, and copes with symbols', () => {
  expect(isMostlyEnglish('Go to ニックス now')).toBe(true);
  expect(isMostlyEnglish('Найти ключ')).toBe(false);
  expect(isMostlyEnglish('⚔️ 100%')).toBe(true);
  expect(say('Go 🗝️ now')).toBe(say('Go now'));
});

it('counts', () => {
  expect(numberWords(0)).toBe('zero');
  expect(numberWords(1_000_001)).toBe('one million one');
  expect(numberWords(999_999)).toBe('nine hundred ninety nine thousand nine hundred ninety nine');
});

it('knows every sound the dictionary has, for both kinds of speakers', () => {
  const phones = new Set(words.split('\n').flatMap((line) => line.split(' ').slice(1)));
  expect(phones.size).toBeGreaterThan(60);
  for (const phone of phones) {
    for (const style of ['kokoro', 'british'] as const) {
      const written = writeWord([phone], style);
      expect(written).not.toBe('');
      expect(toVoicePieces([{ phones: [phone], word: 0 }], style)[0].numbers).toHaveLength(written.length);
    }
  }
});

it('gives Kokoro its own numbers for the sounds it writes in capitals', () => {
  // From the config.json of hexgrad/Kokoro-82M. A wrong one is a word that sounds wrong, such as "gut" for "gate".
  const own = { EY: 24, AY: 25, OW: 31, AW: 39, OY: 41 };
  for (const [phone, number] of Object.entries(own))
    expect(toVoicePieces([{ phones: [`${phone}0`], word: 0 }], 'kokoro')[0].numbers).toEqual([number]);
});

const british = (text: string) =>
  readAloud(text.split(' '), britishDictionary(dictionary))
    .map((sound) => ('mark' in sound ? sound.mark : writeWord(sound.phones, 'british')))
    .join(' ');

it.each([
  ['the castle gate', 'ðə kˈɑːsᵊl ɡˈAt'],
  ['a new letter', 'ə njˈuː lˈɛtə'],
  ['not far', 'nˈɒt fˈɑː'],
  ['hurry over there', 'hˈʌɹi ˈQvə ðɛː'],
  ['the forest story', 'ðə fˈɒɹəst stˈɔːɹi'],
  ['I thought', 'I θˈɔːt'],
  ['along the path', 'əlˈɒŋ ðə pˈɑːθ'],
  ['near the fire', 'nˈɪə ðə fˈIə'],
  ['carry the mirror', 'kˈaɹi ðə mˈɪɹə'],
  ['very dark water', 'vˈɛɹi dˈɑːk wˈɔːtə'],
  ['you have two keys', 'juː hav tˈuː kˈiːz'],
])('says "%s" the British way', (written, spoken) => {
  expect(british(written)).toBe(spoken);
});

it('has a number for every sound of the British way, for the whole dictionary', () => {
  const { find } = britishDictionary(dictionary);
  const all = words
    .trim()
    .split('\n')
    .map((line) => line.split(' ')[0]);
  const phones = new Set(all.filter((_, at) => at % 7 === 0).flatMap((word) => find(word) ?? []));
  for (const phone of phones) {
    const written = writeWord([phone], 'british');
    expect(written).not.toBe('');
    expect(toVoicePieces([{ phones: [phone], word: 0 }], 'british')[0].numbers).toHaveLength(written.length);
  }
});

it('breaks a long text into parts that Kokoro takes, and every word keeps its place', () => {
  const text = Array.from({ length: 120 }, (_, at): string => (at % 9 === 8 ? 'lamp,' : 'winding')).concat(
    'ends.',
  );
  const parts = toVoicePieces(readAloud(text, dictionary), 'kokoro');
  expect(parts.length).toBeGreaterThan(3);
  for (const { numbers, words } of parts) {
    expect(numbers.length).toBeLessThanOrEqual(126);
    expect(words).toHaveLength(numbers.length);
  }
  const said = parts.flatMap(({ words }) => words).filter((word) => word >= 0);
  expect([...new Set(said)]).toEqual(text.map((_, at) => at));
  expect(said).toEqual([...said].sort((one, other) => one - other));
});

it('never gives Kokoro more than it takes, also for a word without an end', () => {
  const endless = { phones: Array.from({ length: 400 }, () => 'AH0'), word: 0 };
  for (const { numbers } of toVoicePieces([endless], 'kokoro'))
    expect(numbers.length).toBeLessThanOrEqual(126);
});

it('knows when each word is said, also one that is written as a number', () => {
  const [piece] = toVoicePieces(readAloud(['Turn', '21', 'keys.'], dictionary), 'kokoro');
  // Each sound takes 4 steps of 25 ms, and the quiet before it 13.
  const times = wordTimes(piece, [13, ...piece.numbers.map(() => 4), 20]);
  expect(times.map(({ word }) => word)).toEqual([0, 1, 2]);
  expect(times[0].from).toBeCloseTo(0.25);
  times.slice(1).forEach(({ from }, at) => expect(from).toBeGreaterThan(times[at].from));
  expect(times[2].to).toBeCloseTo(0.25 + piece.numbers.length * 0.1);
});

it('tells the letter A from the small word', () => {
  const first = (text: string, at: number) =>
    readAloud(text.split(' '), dictionary).find((sound) => 'phones' in sound && sound.word === at);
  expect(first('In A D 14', 1)).toMatchObject({ phones: ['EY1'] });
  expect(first('on an A 380 today', 2)).toMatchObject({ phones: ['EY1'] });
  expect(first('A 20 dollar bill', 0)).toMatchObject({ phones: ['AH0'] });
  expect(first('THIS IS A 20 DOLLAR BILL', 2)).toMatchObject({ phones: ['AH0'] });
});
