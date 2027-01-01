import { readFileSync } from 'node:fs';

import { britishDictionary } from '@/domain/sounds/british';
import { letterSounds } from '@/domain/sounds/letter-sounds';
import { readAloud, type Dictionary } from '@/domain/sounds/read-aloud';
import { speechOf, wordsOf } from '@/domain/text';

// The reading test: made-up lines, and exactly what every voice gets for them.
it.each([
  ['It was -5°C, then -3 outside.', 'It was minus 5 degrees Celsius, then minus 3 outside.'],
  ['On Jan. 5 and Sept. 12 for ¥3,000.', 'On January 5 and September 12 for 3,000 yen.'],
  ['It costs $3.50 now.', 'It costs 3 dollars and 50 cents now.'],
  ['Only $0.99, or £1.01!', 'Only 99 cents, or 1 pound and 1 penny!'],
  ['They raised $3.5 million.', 'They raised 3.5 million dollars.'],
  [
    'A $2B deal, €5 each, 12,50€ in all',
    'A 2 billion dollar deal, 5 euros each, 12 euros and 50 cents in all',
  ],
  ['A $5 fee', 'A 5 dollar fee'],
  ['Between $5-$10 or $1,200', 'Between 5 to 10 dollars or 1,200 dollars'],
  ['Due 12/25/2026, sent 2026-01-02.', 'Due December 25th 2026, sent January 2nd 2026.'],
  ['On 25/12/26 and 3/13/2027', 'On December 25th 2026 and March 13th 2027'],
  ['Call 555-0123 or (212) 555-0199.', 'Call 5 5 5, 0 1 2 3 or 2 1 2, 5 5 5, 0 1 9 9.'],
  ['It is 10 cm wide and 1 kg.', 'It is 10 centimeters wide and 1 kilogram.'],
  [
    '60mph, 5GB, 20°C and 3.5 km/h',
    '60 miles per hour, 5 gigabytes, 20 degrees Celsius and 3.5 kilometers per hour',
  ],
  ['A 5G phone with a 4K screen and 10K views', 'A 5G phone with a 4K screen and 10 thousand views'],
  ['At 7:30pm or 9 a.m. on Monday', 'At 7:30 P M or 9 A M on Monday'],
  ['See Fig. 3 and pp. 12–15.', 'See figure 3 and pages 12–15.'],
  ['No. 5 is out. No. It is not.', 'number 5 is out. No. It is not.'],
  ['Fruit, e.g. apples, pears, etc.', 'Fruit, for example apples, pears, et cetera.'],
  ['Dr. Reed lives on Oak St. near St. Paul.', 'Doctor Reed lives on Oak Street near Saint Paul.'],
  ['J. K. Moss left the U.S. in the 1980s.', 'J K Moss left the U S in the 19 eighties.'],
  ['Add 1/2 cup and 3/4 more', 'Add one half cup and three quarters more'],
  ['Known facts [12] and more [3, 4] and [5–7].', 'Known facts and more and.'],
  ['Write to me@example.com or open notes.txt', 'Write to me@example dot com or open notes dot txt'],
  ['Read p. 4 w/ care, 24/7', 'Read page 4 with care, 24 7'],
  ['Version 2.5 of A.I. and “B.”', 'Version 2.5 of A I and “B.”'],
])('says "%s"', (written, spoken) => {
  expect(speechOf(wordsOf(written)).text).toBe(spoken);
});

it('keeps each word at its own place, also when two are said together', () => {
  const text = 'They raised $3.5 million today';
  const words = wordsOf(text);
  const { text: said, wordAt } = speechOf(words);
  const shown = (place: number) => text.slice(words[wordAt(place)].from, words[wordAt(place)].to);
  expect(shown(said.indexOf('3.5'))).toBe('$3.5');
  expect(shown(said.indexOf('dollars'))).toBe('million');
  expect(shown(said.indexOf('today'))).toBe('today');
});

const list = readFileSync('assets/voices/words.txt', 'utf8');
const american: Dictionary = {
  find: (word) => {
    const at = list.indexOf(`\n${word} `);
    return at < 0 ? null : list.slice(at + word.length + 2, list.indexOf('\n', at + 1)).split(' ');
  },
  guess: letterSounds(new Uint8Array(readFileSync('assets/voices/letters.bin'))),
};
const phonesOf = (text: string, word: string, from = american) => {
  const words = text.split(' ');
  const at = words.findIndex((one) => one.toLowerCase().startsWith(word));
  const sound = readAloud(words, from).find((one) => one.word === at)!;
  return 'phones' in sound ? sound.phones.join(' ') : '';
};

it.each([
  ['You can read this today', 'read', 'R IY1 D'],
  ['Read the first page', 'read', 'R IY1 D'],
  ['It is a good read', 'read', 'R IY1 D'],
  ['Did she read it?', 'read', 'R IY1 D'],
  ['I read every day', 'read', 'R IY1 D'],
  ['I have never read it', 'read', 'R EH1 D'],
  ['Anna read the letter', 'read', 'R EH1 D'],
  ['The letter was read aloud', 'read', 'R EH1 D'],
  ['She opened it and read the first line', 'read', 'R EH1 D'],
  ['The wind blew all night', 'wind', 'W IH1 N D'],
  ['Remember to wind the clock', 'wind', 'W AY1 N D'],
  ['The paths wind down the hill', 'wind', 'W AY1 N D'],
  ['The cold wind down there', 'wind', 'W AY1 N D'],
  ['I live near the sea', 'live', 'L IH1 V'],
  ['The birds live in the roof', 'live', 'L IH1 V'],
  ['A live concert', 'live', 'L AY1 V'],
  ['The site is live now', 'live', 'L AY1 V'],
  ['They want to record a song', 'record', 'R AH0 K AO1 R D'],
  ['She broke the record', 'record', 'R EH1 K ER0 D'],
  ['Please close the door', 'close', 'K L OW1 Z'],
  ['The shop is close to us', 'close', 'K L OW1 S'],
  ['Use the back door', 'use', 'Y UW1 Z'],
  ['It is of no use', 'use', 'Y UW1 S'],
  ['The Polish word', 'polish', 'P OW1 L IH0 SH'],
])('in "%s" says "%s" as %s', (text, word, phones) => {
  expect(phonesOf(text, word)).toBe(phones);
});

it('says them the British way for a British voice', () => {
  expect(phonesOf('She broke the record', 'record', britishDictionary(american))).toBe('R EH1 K AH0 D');
});
