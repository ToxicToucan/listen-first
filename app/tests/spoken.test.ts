import { readFileSync } from 'node:fs';

import { britishDictionary } from '@/domain/sounds/british';
import { letterSounds } from '@/domain/sounds/letter-sounds';
import { readAloud, type Dictionary } from '@/domain/sounds/read-aloud';
import { speechOf, wordsOf } from '@/domain/text';

// The reading test: made-up lines, and exactly what every voice gets for them.
it.each([
  ['It was -5°C, then -3 outside.', 'It was minus 5 degrees Celsius, then minus 3 outside.'],
  ['On Jan. 5 and Sept. 12 for ¥3,000.', 'On January 5 and September 12 for 3,000 yen.'],
  [
    'Chapter IV of World War II, and World War I was worse.',
    'Chapter 4 of World War 2, and World War 1 was worse.',
  ],
  [
    "Henry VIII's wives, Elizabeth I, and Louis XIV.",
    "Henry the 8th's wives, Elizabeth the 1st, and Louis the 14th.",
  ],
  ['The chapter I wrote, and Mary I think, on an IV', 'The chapter I wrote, and Mary I think, on an IV'],
  ['II. Final Fantasy VII, Super Bowl LVIII', '2. Final Fantasy 7, Super Bowl 58'],
  ['CPUs, APIs and TVs in A380s, an A380 at 50x', "CPU's, API's and TV's in A380s, an A 380 at 50 times"],
  [
    'Lt. Col. Gray met Gov. Hill near Mt. Hood.',
    'Lieutenant Colonel Gray met Governor Hill near Mount Hood.',
  ],
  ['See §4 or #1, says @name at 5\'10".', 'See section 4 or number 1, says at name at 5 foot 10.'],
  [
    'If 3 < 5 and x > y, open Home > Settings',
    'If 3 is less than 5 and X is more than Y, open Home Settings',
  ],
  [
    'An MP3 on a PS5, H2O, COVID-19, 7/8 of his/her govt.',
    'An MP 3 on a PS 5, H2O, COVID-19, seven eighths of his or her government',
  ],
  [
    'From the mid-1910s and 2000s, 1950s–60s, 1973–present, Mon–Fri',
    'From the mid 19 tens and two thousands, 19 fifties to sixties, 1973 to present, Monday to Friday',
  ],
  [
    'Op. 27 No. 2 in E♭, (b. 1770) c. 1800, AD 14',
    'opus 27 number 2 in E flat, (born 1770) around 1800, A D 14',
  ],
  [
    'A 3x3 grid at 1080p, 1:50,000, 129/130 and US$1.1 billion',
    'A 3 by 3 grid at 1080 P, 1 to 50,000, 129 slash 130 and 1.1 billion U S dollars',
  ],
  ['The ex\u00adample of π, λόγος and 東京 is ±0.2.', 'The example of pi, logos and is plus or minus 0.2.'],
  ['Rhine–Danube and 5/6 in WWII', 'Rhine–Danube and 5/6 in World War 2'],
  ['10^6 and x^2, ~20 or 10+ of them', '10 to the 6 and X squared, about 20 or 10 plus of them'],
  [
    '60 m² or 5m³, 100W, 50°N, ext. 7',
    '60 square meters or 5 cubic meters, 100 watts, 50 degrees north, extension 7',
  ],
  [
    '2 1/2 miles, 1½ cups, a.k.a. lunch, Python3.11',
    '2 and a half miles, 1 and a half cups, also known as lunch, Python 3.11',
  ],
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
  ['Write to me@example.com or open notes.txt', 'Write to me at example dot com or open notes dot txt'],
  ['Read p. 4 w/ care, 24/7', 'Read page 4 with care, 24 7'],
  ['Press Ctrl+C or Cmd+Shift+4 in C:\\Users\\me', 'Press Control C or Command Shift 4 in C, Users, me'],
  ['Open index.html and snake_case.', 'Open index dot H T M L and snake case.'],
  ["6ft 2in, 5'11 and 4'12\"", '6 feet 2 inches, 5 foot 11 and 4\'12"'],
  ['2 tbsp oil @ 7PM, in °C or °F.', '2 tablespoons oil at 7 P M, in degrees Celsius or degrees Fahrenheit.'],
  ['The 7th c. and the 20th cent.', 'The 7th century and the 20th century.'],
  [
    'The U-17s ran 59.8s, r = .87, pp. ix–xii.',
    'The under seventeens ran 59.8 seconds, R equals 0.87, pages 9 to 12.',
  ],
  ['Nooooo! Sooo gooood, Whaaat? S-sorry. Tsk, tsk.', 'No! So good, What? sorry. tisk, tisk.'],
  ['A litttle XVIIIth (III) FFFA in T-town NOOO', 'A little XVIIIth (3, FFFA in T-town NO'],
  [
    'On Tues. and Sat., 5 yrs. ago, he w[oul]d say [T]his. He sat.',
    'On Tuesday and Saturday, 5 years ago, he would say This. He sat.',
  ],
  ['The US forces, 1842--1909, US AND THEM', 'The U S forces, 1842 to 1909, US AND THEM'],
  [
    '¼ tsp. salt, a 6-ft. wall, 16:9 and John 3:1, C# at 7ish, a B+',
    'one quarter teaspoons salt, a 6-foot wall, 16 to 9 and John 3:1, C sharp at 7 ish, a B plus',
  ],
  ['Part III on D-Day, with AAA batteries', 'Part 3 on D-Day, with AAA batteries'],
  [
    'x² + y² = √2, 5! = 120, 1 ≠ ∞, 6.02e23',
    'X squared plus Y squared equals the square root of 2, 5 factorial equals 120, 1 is not infinity, 6.02 times 10 to the 23',
  ],
  [
    'Apt. 4B on the 2nd fl., 9am–5pm, by 2125, 50/50',
    'apartment 4 B on the 2nd floor, 9 A M to 5 P M, by 21 25, 50 50',
  ],
  ["Siobhan's v2.0.1 by the IEEE, PIN 0420", "Shivawn's version 2.0.1 by the I triple E, PIN 0 4 2 0"],
  [
    '5 mg/kg, 2x/day, $12/mo and 20 Mbps',
    '5 milligrams per kilogram, 2 times a day, 12 dollars per month and 20 megabits per second',
  ],
  ['A 3-year, $45 million deal in the mid-90s', 'A 3-year, 45 million dollar deal in the mid nineties'],
  ["Q: a) Rock 'n' roll? A: Yes, at Lv. 9", 'Question: A, Rock and roll? Answer: Yes, at level 9'],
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

it.each([
  ['François Ier et Henri IV, au chapitre III.', 'François premier et Henri 4, au chapitre 3.'],
  ['Au XXe siècle, p. ex. en 1950, cf. p. 12.', 'Au 20e siècle, par exemple en 1950, voir page 12.'],
  ['Le Dr Petit voit l’étudiant(e) et les ami·e·s.', 'Le Docteur Petit voit l’étudiant et les amis.'],
  ['En 52 av. J.-C., c.-à-d. avant.', "En 52 avant Jésus-Christ, c'est-à-dire avant."],
  [
    'Ouvert 24h/24 du lun. au ven., 60 m² et 16 Go.',
    'Ouvert 24 heures sur 24 du lundi au vendredi, 60 mètres carrés et 16 gigaoctets.',
  ],
  [
    'Voir § 4, pp. 3-5, près de l’av. Foch, 15/20 à 12:30',
    "Voir paragraphe 4, pages 3 à 5, près de l'avenue Foch, 15 sur 20 à 12h30",
  ],
  ['Écrivez à info@example.com, le n° 7.', 'Écrivez à info arobase example point com, le numéro 7.'],
])('says "%s" in French', (written, spoken) => {
  expect(speechOf(wordsOf(written, 'fr')).text).toBe(spoken);
});
