/**
 * How French sounds, in two ways. A dictionary's signs (IPA) say it exactly: /ɡʁɑ̃/. A plain spelling says it
 * for English eyes: grahⁿ. The plain one is always made from the signs, so the lessons and the dictionary
 * spell alike. Only ü and ⁿ have to be learned: the u of "tu", and a vowel that goes through the nose.
 */

/** Every sign that the app shows, one line for each kind. A wave stands after its letter. */
export const allSigns = [
  ...['i', 'e', 'ɛ', 'a', 'ɑ', 'ɔ', 'o', 'u', 'y', 'ø', 'œ', 'ə'],
  ...['ɑ\u0303', 'ɛ\u0303', 'ɔ\u0303', 'œ\u0303'],
  ...['j', 'w', 'ɥ'],
  ...['p', 'b', 't', 'd', 'k', 'ɡ', 'f', 'v', 's', 'z', 'ʃ', 'ʒ', 'm', 'n', 'ɲ', 'ŋ', 'l', 'ʁ'],
];

const vowels: Record<string, string> = {
  i: 'ee',
  e: 'ay',
  ɛ: 'eh',
  a: 'ah',
  ɑ: 'ah',
  ɔ: 'o',
  o: 'oh',
  u: 'oo',
  y: 'ü',
  ø: 'uh',
  œ: 'uh',
  ə: 'uh',
  'ɑ\u0303': 'ahⁿ',
  'ɛ\u0303': 'ehⁿ',
  'ɔ\u0303': 'ohⁿ',
  'œ\u0303': 'uhⁿ',
};
/** The other sounds that aren't written as their sign. */
const others: Record<string, string> = { j: 'y', ɥ: 'w', ɡ: 'g', ʃ: 'sh', ʒ: 'zh', ɲ: 'ny', ŋ: 'ng', ʁ: 'r' };
const spell = (sign: string) => vowels[sign] ?? others[sign] ?? sign;

/** How many of the consonants between two vowels start the next beat: "tʁ" and "sj" stay together. */
function startsNext(between: string[]): number {
  let taken = Math.min(1, between.length);
  const at = (back: number) => between[between.length - back];
  if (/^[jwɥ]$/.test(at(taken) ?? '') && at(taken + 1)) taken += 1;
  if (/^[lʁ]$/.test(at(taken) ?? '') && /^[pbtdkɡfv]$/.test(at(taken + 1) ?? '')) taken += 1;
  return taken;
}

/** One word, beat by beat. */
function spellWord(word: string): string {
  const signs = word.match(/.\u0303?/gu) ?? [];
  const beats: string[][] = [[]];
  let between: string[] = [];
  let hasVowel = false;
  for (const sign of signs) {
    if (!vowels[sign]) {
      between.push(sign);
      continue;
    }
    const cut = hasVowel ? between.length - startsNext(between) : 0;
    beats.at(-1)!.push(...between.slice(0, cut));
    if (hasVowel) beats.push([]);
    beats.at(-1)!.push(...between.slice(cut), sign);
    between = [];
    hasVowel = true;
  }
  beats.at(-1)!.push(...between);
  return beats
    .map((beat, at) => {
      const last = beat.at(-1)!;
      // "tahny" would sound like "tawny".
      if (last === 'ɲ') return `${beat.map(spell).join('')}uh`;
      // "bon" would look like the French word, and one s at the end like a z.
      const isDoubled =
        beat.length > 1 &&
        (last === 's' || (at === beats.length - 1 && beat.at(-2) === 'ɔ' && /^[a-zɡ]$/.test(last)));
      return beat.map(spell).join('') + (isDoubled ? spell(last) : '');
    })
    .join('-');
}

/** "lə pəti ʃa" as "luh puh-tee shah". */
export const plainSpelling = (signs: string): string => signs.split(' ').map(spellWord).join(' ');
