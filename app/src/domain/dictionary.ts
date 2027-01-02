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

  constructor(private readonly text = '') {
    for (const line of text.split('\n')) {
      const end = line.indexOf('\t');
      if (end > 0) this.lines.set(line.slice(0, end), line.slice(end + 1));
    }
  }

  has = (word: string): boolean => this.lines.has(bareWord(word));

  /** All forms of a word, such as those of a verb. Searching the text as a whole is quick, and going through its lines isn't. */
  formsOf(word: string): string[] {
    const { text } = this;
    const sign = `=${bareWord(word)}`;
    const forms: string[] = [];
    for (let at = text.indexOf(sign); at >= 0; at = text.indexOf(sign, at + 1)) {
      const end = text[at + sign.length];
      const from = text.lastIndexOf('\n', at) + 1;
      const kind = text.slice(Math.max(text.lastIndexOf('\t', at), from) + 1, at);
      const form = text.slice(from, text.indexOf('\t', from));
      const isOne = (!end || end === '\t' || end === '\n') && /^[a-z]+$/.test(kind);
      if (isOne && !forms.includes(form)) forms.push(form);
    }
    return forms;
  }

  /** Everything a word can be, with each base form once. */
  of(word: string, depth = 0): Entry[] {
    const base = bareWord(word);
    const found: Entry[] = [];
    for (const one of this.lines.get(base)?.split('\t') ?? []) {
      const at = one.search(/[:=]/);
      const [kind, gender, rest] = [one[0], one.slice(1, at), one.slice(at + 1)];
      if (one[at] === ':') found.push({ base, kind, gender, meanings: withoutRepeats(rest.split('¦')) });
      // A form of a form, as a plural of a feminine, is followed twice.
      else if (depth < 2) {
        const next = this.of(rest, depth + 1);
        const same = next.filter((other) => other.kind === kind);
        // "Dessinée" is an adjective there, and "dessiné" only a form of the verb.
        found.push(...(same.length > 0 ? same : next));
      }
    }
    return found.filter(
      (one, at) =>
        found.findIndex(
          ({ base: other, meanings }) => other === one.base && meanings[0] === one.meanings[0],
        ) === at,
    );
  }
}

const partsOf = (meaning: string) => meaning.split(/[;,]/).map((one) => one.trim());
/** "To comprise" says nothing new after "to include; to comprise". */
function withoutRepeats(meanings: string[]): string[] {
  const said = new Set<string>();
  return meanings.filter((meaning) => {
    const parts = partsOf(meaning);
    const isNew = parts.some((part) => !said.has(part));
    parts.forEach((part) => said.add(part));
    return isNew;
  });
}

const wordsIn = (text: string) => text.toLowerCase().match(/\p{L}+/gu) ?? [];
export const small = new Set(
  'to a an the of be is are was were in on at it or and with for by as i'.split(' '),
);
/** "repeats" and "repeat" are the same word here, and so are "signing" and "sign". */
function isAlike(one: string, other: string): boolean {
  if (small.has(one) || small.has(other)) return false;
  // "Lives" is "life".
  const [a, b] = [one, other].map((word) => word.replace(/ves$/, 'f'));
  let same = 0;
  while (same < a.length && a[same] === b[same]) same++;
  return a === b || (same >= 3 && same >= Math.max(a.length, b.length) - 3);
}
/** If a meaning is what the word became in this sentence. */
const says = (meaning: string, here: string) => {
  const there = wordsIn(here);
  return wordsIn(meaning.replace(/\([^)]*\)/g, '')).some((one) => there.some((other) => isAlike(one, other)));
};

export const isSaid = ({ meanings }: Entry, here: string): boolean => meanings.some((one) => says(one, here));

/** If a meaning says no more and no less than these words do one by one. `isNeeded` are those that have to be in it. */
export function isSame(meaning: string, each: string[][], isNeeded: boolean[]): boolean {
  const said = wordsIn(meaning.replace(/\([^)]*\)/g, '')).filter(
    (one) => !small.has(one) && !filler.has(one),
  );
  const all = each.map((meanings) => wordsIn(meanings.join(' ').replace(/\([^)]*\)/g, '')));
  return (
    said.length > 0 &&
    said.every((one) => all.some((words) => words.some((word) => isAlike(one, word)))) &&
    all.every((words, at) => !isNeeded[at] || said.some((one) => words.some((word) => isAlike(one, word))))
  );
}
const filler = new Set(['don', 't', 's', 'do', 'does', 'my', 'your', 'one']);

const after = (words: string) => new Set(words.split(' '));
const namers = after(
  "le la l' les un une des du au aux ce cet cette ces mon ma mes ton ta tes son sa ses notre nos votre vos leur leurs chaque quelques plusieurs deux trois quatre cinq six sept huit neuf dix cent cents",
);
const doers = after("je j' tu il elle on nous vous ils elles se s' me m' te t' ne n' y lui qui");

const helpers = /^(?:est|sont|suis|es|sommes|êtes|était|étaient|a|ont|ai|as|avons|avez|avait|avaient)$/;

/** If the words around one make it a noun or a verb: "la monte" or "Orla monte les marches". */
export function kindAround(
  text: string,
  { from, to }: { from: number; to: number },
  kindsOf: (word: string) => Entry['kind'][],
): 'n' | 'v' | null {
  const before = text.slice(0, from);
  const word = /([\p{L}]+['’]?)\s*$/u.exec(before)?.[1] ?? '';
  const last = bareWord(word);
  if (namers.has(last)) return 'n';
  if (doers.has(last)) return 'v';
  // "Elle est arrivée", and no "arrival".
  if (helpers.test(last)) return /(?:é|u|i)e?s?$/.test(text.slice(from, to)) ? 'v' : null;
  const next = bareWord(/^\s*(\p{L}+['’]?)/u.exec(text.slice(to))?.[1] ?? '');
  // A name, or the start of something, and then what is done to a thing.
  const isStart = !word || last === 'et' || last === 'ou' || /^\p{Lu}/u.test(word);
  if (isStart && namers.has(next)) return 'v';
  // "Le vent souffle": after a noun comes what it does, unless it could be how it is, as in "la mer calme".
  const own = kindsOf(text.slice(from, to));
  const others = kindsOf(word);
  const isNoun = others.length > 0 ? others[0] === 'n' : /^\p{Lu}/u.test(word);
  const canDo = own.includes('v') && own.includes('n') && own.every((kind) => kind === 'v' || kind === 'n');
  // "Il s’est rendu compte" has its verb already.
  const hasVerb = helpers.test(bareWord(/(\p{L}+)['’\s]+\p{L}+\s*$/u.exec(before)?.[1] ?? ''));
  return isNoun && !hasVerb && !others.includes('a') && canDo ? 'v' : null;
}

/** Puts what fits this sentence first, among the kinds of word and among the meanings. */
export function sortedFor(entries: Entry[], here: string | null, around: 'n' | 'v' | null = null): Entry[] {
  const isAround = ({ kind }: Entry) => Number(kind === around);
  if (!here) return [...entries].sort((a, b) => isAround(b) - isAround(a));
  const isFit = (meaning: string) => says(meaning, here);
  // "Is signing" is the verb, where "sign" could be both.
  const isVerb = /\b(is|are|was|were|will|to|has|have)\b|(ing|ed)\b/i.test(here);
  const fits = (entry: Entry) =>
    (isFit(entry.meanings[0]) ? 2 : 0) + (around ? isAround(entry) : Number(isVerb && entry.kind === 'v'));
  return entries
    .map((entry) => ({ ...entry, meanings: fitFirst(entry.meanings, isFit) }))
    .sort((a, b) => fits(b) - fits(a));
}
const fitFirst = (all: string[], isFit: (one: string) => boolean) => [
  ...all.filter(isFit),
  ...all.filter((one) => !isFit(one)),
];

const widest = 26;
/** "Used to soften an order" says how a word is used, and isn't what it means. */
const isNote = (text: string) =>
  /^(?:used|in particular|e\.g|see|synonym|indicat|express(?:es|ing|ion)|introduc|denot|mark(?:s|ed)|form(?:s)? |any |which |having |relating )/i.test(
    text,
  );
/** One or two words that stand under a word: "sign (indicator; indication)" is "sign". */
export function shortMeaning(
  { meanings, kind, base }: Entry,
  word: string,
  here: string | null,
): string | null {
  for (const meaning of meanings) {
    const pieces = meaning
      .replace(/\([^)]*\)|\[[^\]]*\]/g, '')
      .split(/[;,]/)
      .map((one) => one.trim())
      .filter((one) => one && one.length <= widest && !isNote(one));
    const piece = (here && pieces.find((one) => says(one, here))) || pieces[0];
    if (!piece) continue;
    // "Répète" is "repeat", and only "répéter" is "to repeat".
    const plain = piece
      .replace(/^(?:to )?there be\b/i, 'there is')
      // "A computer" is "computer", because "un" has its own.
      .replace(kind === 'n' ? /^(?:an?|the) (?=\S)/i : /^$/, '');
    return kind === 'v' && bareWord(word) !== base
      ? plain.replace(/^to /i, '')
      : plain.replace(/^To /, 'to ');
  }
  return null;
}

/** The first short meaning of each line: "stroke" and "blow". */
export const shortMeanings = (entry: Entry, word: string): string[] =>
  entry.meanings
    .map((meaning) => shortMeaning({ ...entry, meanings: [meaning] }, word, null))
    .filter((one) => one !== null);
