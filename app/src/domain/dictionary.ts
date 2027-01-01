/** The French dictionary: what a word can be, its base form, and all its meanings. `scripts/french-dictionary.py` makes it. */

export type Entry = {
  /** The base form, as "répéter" for "répète". */
  base: string;
  kind: string;
  /** Of a noun: `m`, `f`, or `b` for one that can be both. */
  gender: string;
  meanings: string[];
};

const kinds: Record<string, string> = {
  n: 'noun',
  v: 'verb',
  a: 'adjective',
  d: 'adverb',
  p: 'pronoun',
  r: 'preposition',
  c: 'conjunction',
  t: 'determiner',
  m: 'number',
  i: 'exclamation',
  x: 'expression',
  o: 'contraction',
};
const genders: Record<string, string> = { m: 'masculine', f: 'feminine', b: 'masculine or feminine' };

/** "noun, feminine" */
export const kindOf = ({ kind, gender }: Entry): string =>
  [kinds[kind] ?? '', genders[gender] ?? ''].filter(Boolean).join(', ');

export const bareWord = (word: string): string => word.toLowerCase().replace(/’/g, "'").replace(/\s+/g, ' ');

export class Dictionary {
  private readonly lines = new Map<string, string>();

  constructor(text = '') {
    for (const line of text.split('\n')) {
      const end = line.indexOf('\t');
      if (end > 0) this.lines.set(line.slice(0, end), line.slice(end + 1));
    }
  }

  has = (word: string): boolean => this.lines.has(bareWord(word));

  /** Everything a word can be, with each base form once. */
  of(word: string, depth = 0): Entry[] {
    const base = bareWord(word);
    const found: Entry[] = [];
    for (const one of this.lines.get(base)?.split('\t') ?? []) {
      const at = one.search(/[:=]/);
      const [kind, gender, rest] = [one[0], one.slice(1, at), one.slice(at + 1)];
      if (one[at] === ':') found.push({ base, kind, gender, meanings: rest.split('¦') });
      // A form of a form, as a plural of a feminine, is followed twice.
      else if (depth < 2) found.push(...this.of(rest, depth + 1).filter((other) => other.kind === kind));
    }
    return found.filter(
      (one, at) =>
        found.findIndex(
          ({ base: other, meanings }) => other === one.base && meanings[0] === one.meanings[0],
        ) === at,
    );
  }
}

const wordsIn = (text: string) => text.toLowerCase().match(/\p{L}+/gu) ?? [];
const small = new Set('to a an the of be is are was were in on at it or and with for by as i'.split(' '));
/** "repeats" and "repeat" are the same word here, and so are "signing" and "sign". */
function isAlike(a: string, b: string): boolean {
  if (small.has(a) || small.has(b)) return false;
  let same = 0;
  while (same < a.length && a[same] === b[same]) same++;
  return a === b || (same >= 3 && same >= Math.max(a.length, b.length) - 3);
}
/** If a meaning is what the word became in this sentence. */
const says = (meaning: string, here: string) => {
  const there = wordsIn(here);
  return wordsIn(meaning.replace(/\([^)]*\)/g, '')).some((one) => there.some((other) => isAlike(one, other)));
};

/** Puts what fits this sentence first, among the kinds of word and among the meanings. */
export function sortedFor(entries: Entry[], here: string | null): Entry[] {
  if (!here) return entries;
  const isFit = (meaning: string) => says(meaning, here);
  // "Is signing" is the verb, where "sign" could be both.
  const isVerb = /\b(is|are|was|were|will|to|has|have)\b|(ing|ed)\b/i.test(here);
  const fits = ({ kind, meanings }: Entry) => (isFit(meanings[0]) ? 2 : 0) + Number(isVerb && kind === 'v');
  return entries
    .map((entry) => ({ ...entry, meanings: fitFirst(entry.meanings, isFit) }))
    .sort((a, b) => fits(b) - fits(a));
}
const fitFirst = (all: string[], isFit: (one: string) => boolean) => [
  ...all.filter(isFit),
  ...all.filter((one) => !isFit(one)),
];

const widest = 26;
/** One or two words that stand under a word: "sign (indicator; indication)" is "sign". */
export function shortMeaning(
  { meanings, kind, base }: Entry,
  word: string,
  here: string | null,
): string | null {
  for (const meaning of meanings) {
    const pieces = meaning
      .replace(/\([^)]*\)/g, '')
      .split(/[;,]/)
      .map((one) => one.trim())
      .filter((one) => one && one.length <= widest);
    const piece = (here && pieces.find((one) => says(one, here))) || pieces[0];
    if (!piece) continue;
    // "Répète" is "repeat", and only "répéter" is "to repeat".
    return kind === 'v' && bareWord(word) !== base
      ? piece.replace(/^to /i, '')
      : piece.replace(/^To /, 'to ');
  }
  return null;
}
