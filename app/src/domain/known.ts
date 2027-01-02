/** Which words someone knows or learns, and how much of a page that is. What has no mark is new. */

import { bareWord, shortMeaning, type Dictionary, type Entry } from './dictionary';
import { meaningsOf, partsOf, whole } from './gloss';
import type { StudyWord } from './study';

export type Mark = 'new' | 'learning' | 'known';
/** By the base form of the word. */
export type Marks = Map<string, Mark>;

const short: Record<string, string> = {
  ...whole,
  l: 'le',
  s: 'se',
  jusqu: 'jusque',
  lorsqu: 'lorsque',
  puisqu: 'puisque',
};
export const wholeWord = (word: string): string | undefined =>
  short[/^(\p{L}+)['’]$/u.exec(word.toLowerCase())?.[1] ?? ''];
/** Where the dictionary starts with something rare: "est" is "is", and only then "east". */
export const usual: Record<string, string> = {
  est: 'être',
  es: 'être',
  suis: 'être',
  été: 'être',
  a: 'avoir',
  as: 'avoir',
  ai: 'avoir',
  fait: 'faire',
  mets: 'mettre',
  part: 'partir',
  passe: 'passer',
  joue: 'jouer',
  reste: 'rester',
  cet: 'ce',
};

/** The base a word is marked by. `entries` start with what it is in its sentence. */
export const baseOf = (word: string, entries: Entry[]): string =>
  wholeWord(word) ?? entries[0]?.base ?? bareWord(word);

/** The base of a word that was kept. Without one, its meaning says which word it was. */
export function baseIn({ word, meaning, base }: StudyWord, dictionary: Dictionary | null): string {
  if (base) return base;
  const entries = dictionary?.of(word) ?? [];
  const first = meaning.split(',')[0].trim();
  const said = entries.filter(({ meanings }) => first !== '' && meanings.some((one) => one.includes(first)));
  const isOne = new Set(entries.map((entry) => entry.base)).size === 1;
  return baseOf(word, said.length > 0 || !isOne ? said : entries);
}

export const marksOf = (words: StudyWord[], dictionary: Dictionary | null): Marks =>
  new Map(
    words
      .filter(({ isSentence }) => !isSentence)
      .map((word): [string, Mark] => [baseIn(word, dictionary), word.isKnown ? 'known' : 'learning']),
  );

export type PageWord = { base: string; meaning: string; times: number; mark: Mark };
export type PageWords = { all: number; known: number; learning: number; words: PageWord[] };

/** Every word on a page, each once, with the most used first. Names and numbers don't count. */
export function wordsOn(texts: string[], dictionary: Dictionary, marks: Marks): PageWords {
  const found = new Map<string, PageWord>();
  const seen = new Map<string, PageWord | null>();
  const look = (word: string): PageWord | null => {
    const entries = dictionary.of(wholeWord(word) ?? word);
    if (entries.length === 0) return null;
    const bases = [
      ...new Set([usual[bareWord(word)] ?? baseOf(word, entries), ...entries.map(({ base }) => base)]),
    ];
    // "Suis" is known to someone who knows "être", and doesn't have to be "suivre".
    const base =
      bases.find((one) => marks.get(one) === 'known') ?? bases.find((one) => marks.has(one)) ?? bases[0];
    const old = found.get(base);
    if (old) return old;
    const entry = entries.find((one) => one.base === base) ?? entries[0];
    const meaning =
      meaningsOf(base)?.slice(0, 2).join(', ') ?? shortMeaning(entry, base, null) ?? entry.meanings[0];
    const one: PageWord = { base, meaning, times: 0, mark: marks.get(base) ?? 'new' };
    found.set(base, one);
    return one;
  };
  let all = 0;
  const count = { known: 0, learning: 0, new: 0 };
  for (const text of texts) {
    const parts = partsOf(text);
    for (const { word, from } of parts) {
      // "Paris" inside a sentence is a name, and the dictionary only knows it as bets.
      if (from > parts[0].from && /^\p{Lu}/u.test(word)) continue;
      const bare = bareWord(word);
      let one = seen.get(bare);
      if (one === undefined) {
        one = look(bare);
        seen.set(bare, one);
      }
      if (!one) continue;
      one.times += 1;
      all += 1;
      count[one.mark] += 1;
    }
  }
  const words = [...found.values()].filter(({ times }) => times > 0).sort((a, b) => b.times - a.times);
  return { all, known: count.known, learning: count.learning, words };
}
/**
 * The most useful first: what the text says most often, and then what is common anywhere. `rankOf` gives the place
 * in a list of common words.
 */
export const usefulFirst = (words: PageWord[], rankOf: (base: string) => number | undefined): PageWord[] => {
  const place = ({ base }: PageWord) => rankOf(base) ?? Infinity;
  return [...words].sort((a, b) => b.times - a.times || (place(a) === place(b) ? 0 : place(a) - place(b)));
};
/** Whole numbers, so that all of it is only said when it is all of it. */
export const shareKnown = ({ all, known }: PageWords): number =>
  all === 0 ? 0 : Math.floor((known / all) * 100);
