/** Roman numbers, such as the seven in "Final Fantasy VII". Said as letters they make no sense. */

const values = { I: 1, V: 5, X: 10, L: 50, C: 100 };

/** Null when it isn't one, such as "VV". By itself a single letter is a letter, so it needs `isSure`. */
export function romanNumber(word: string, isSure = false): number | null {
  const isNumber = isSure
    ? /^(?=.)(?:XC|XL|L?X{0,3})(?:IX|IV|V?I{0,3})$/.test(word)
    : /^(?=..)X{0,3}(?:IX|IV|V?I{0,3})$/.test(word) && word !== 'XX' && word !== 'XXX';
  if (!isNumber) return null;
  const each = [...word].map((letter) => values[letter as keyof typeof values]);
  return each.reduce((sum, value, at) => sum + (value < (each[at + 1] ?? 0) ? -value : value), 0);
}

const counted = new Set(
  (
    'act appendix article book canto chapter class figure grade group level lesson line mark page part phase ' +
    'psalm round scene section stage step table title type unit volume bowl war olympiad'
  ).split(' '),
);
const rulers = new Set(
  (
    'albert alexander alfonso benedict carl catherine charles christian clement constantine edward elizabeth ' +
    'ferdinand francis franz frederick george gregory gustav harald henry innocent ivan james john joseph ' +
    'julius leo leopold louis ludwig mary napoleon nicholas otto paul peter philip pius ramesses richard ' +
    'rudolf urban victor wilhelm william xerxes darius ptolemy'
  ).split(' '),
);

const ending = (number: number) =>
  number > 10 && number < 14 ? 'th' : (['th', 'st', 'nd', 'rd'][number % 10] ?? 'th');

/** What is said for a word that stands after `before`: "4" in "Chapter IV" and "the 8th" in "Henry VIII". */
export function sayRoman(word: string, before: string, isEnd: boolean): string | null {
  if (!/^[IVXLC]+$/.test(word)) return null;
  const last = before.toLowerCase().replace(/[^a-z]/g, '');
  const isRuler = /^\p{Lu}/u.test(before) && rulers.has(last);
  // "Chapter I" is a one, and in "the chapter I wrote" and "Mary, I think" someone talks.
  // Someone is given "an IV".
  if (/^(?:an?|by|her|his|my|your)$/.test(last)) return null;
  const isMe = word === 'I' && !(last === 'war' && /^W/.test(before)) && !(isEnd && /^\p{Lu}/u.test(before));
  const isSure = !isMe && (isRuler || counted.has(last));
  const number = romanNumber(word, isSure);
  if (number === null) return null;
  return isRuler && !/[,.;:!?]$/.test(before) ? `the ${number}${ending(number)}` : String(number);
}
