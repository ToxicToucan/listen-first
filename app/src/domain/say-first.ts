/** What is asked in English and answered in French: in which order, how long the pause is, and what the voice says. */

import { plainName, type DeckWord } from './deck';
import type { Dictionary } from './dictionary';
import { baseIn, type Mark } from './known';
import type { Language } from './language';
import type { StudyWord } from './study';
import { secondsOf, startsOf, wordsOf, type Line } from './text';

export type Phrase = {
  english: string;
  french: string;
  /** Comes back soon after, because someone is learning it. */
  isLearning: boolean;
  /** A line of a text, which has to be translated first. */
  line?: Line;
};
export type Wait = 'short' | 'usual' | 'long';
export type Asking = { wait: Wait; isTwice: boolean };

/** Seconds: a while to think, and so many times as long as the voice needs to say it. */
const waits: Record<Wait, { think: number; times: number }> = {
  short: { think: 0.8, times: 1.2 },
  usual: { think: 1.8, times: 1.6 },
  long: { think: 3.5, times: 2.2 },
};
/** After the answer, before the next one is asked. */
const afterwards = 1.2;

const lineOf = (text: string, language: Language, rest: number): Line => ({
  id: `say first ${language}`,
  para: 'say first',
  text,
  isHead: false,
  words: wordsOf(text, language),
  language,
  rest,
});

/** How many lines one phrase has. */
export const linesEach = ({ isTwice }: Asking): number => (isTwice ? 3 : 2);
/** The English and a pause, then the French. Said twice, there is time to say it along in between. */
export function turnsOf({ english, french }: Phrase, { wait, isTwice }: Asking): Line[] {
  const { think, times } = waits[wait];
  const answer = (rest: number) => lineOf(french, 'fr', rest);
  const ask = lineOf(english, 'en', think + secondsOf(french) * times);
  return isTwice
    ? [ask, answer(secondsOf(french) * 1.25 + 0.4), answer(afterwards)]
    : [ask, answer(afterwards)];
}
/** About how long a phrase takes, for the clock on the lock screen. */
export function secondsFor(phrase: Phrase, asking: Asking): number {
  // What isn't translated yet is about as long as the other language.
  const text = phrase.line?.text ?? '';
  const whole = { ...phrase, english: phrase.english || text, french: phrase.french || text };
  return startsOf(turnsOf(whole, asking)).at(-1)!;
}

/** One or two meanings are enough to know which word is asked: "to eat, to have a meal". */
export function askedOf(meaning: string, most = 2): string {
  const all = meaning
    .split('\n')[0]
    .replace(/^\d+\.\s*/, '')
    .replace(/\([^)]*\)|\[[^\]]*\]/g, '')
    .split(/[;,/]/)
    .map((one) => one.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  return [...new Set(all)].slice(0, most).join(', ');
}

/** Longer than this nobody keeps a sentence in mind. */
const longest = 110;
const isSayable = (english: string, french: string) =>
  /\p{L}/u.test(english) && /\p{L}/u.test(french) && french.length <= longest;

export type What = 'words' | 'sentences';

/** The words that were kept. Those that are practiced next come first, and known ones stay out. */
export function fromKept(words: StudyWord[], what: What, dictionary: Dictionary | null): Phrase[] {
  const asked = words
    .filter(({ isKnown, isSentence }) => !isKnown && !(isSentence && what === 'words'))
    .sort((a, b) => a.due - b.due)
    .map((word) => ({
      english: what === 'words' ? askedOf(word.meaning, 1) : word.english,
      // "To eat" asks for "manger", also when it was "mange" in the sentence.
      french: what === 'words' ? baseIn(word, dictionary) : word.line,
      isLearning: word.known < 2,
    }))
    .filter(({ english, french }) => isSayable(english, french));
  // Two words can be kept from one sentence, and that sentence by itself too.
  return asked.filter(({ french }, at) => asked.findIndex((one) => one.french === french) === at);
}

/** The words of a deck. Two that are learned come between those that are new, which go on from `last`. */
export function fromDeck(
  words: DeckWord[],
  what: What,
  markOf: (word: DeckWord) => Mark,
  last?: string,
): Phrase[] {
  const all: Record<'new' | 'learning', Phrase[]> = { new: [], learning: [] };
  for (const word of words) {
    const mark = markOf(word);
    if (mark === 'known') continue;
    const name = plainName(word).split(/[,;/]/)[0].trim();
    const [english, french] =
      what === 'words' ? [askedOf(word.meaning), name] : [word.english.split('\n')[0], word.line];
    if (isSayable(english, french)) all[mark].push({ english, french, isLearning: mark === 'learning' });
  }
  const start = Math.max(
    0,
    all.new.findIndex(({ french }) => french === last),
  );
  all.new = [...all.new.slice(start), ...all.new.slice(0, start)];
  const mixed: Phrase[] = [];
  let [known, fresh] = [0, 0];
  while (known < all.learning.length || fresh < all.new.length) {
    mixed.push(...all.learning.slice(known, known + 2), ...all.new.slice(fresh, fresh + 1));
    known += 2;
    fresh += 1;
  }
  return mixed;
}

/** The sentences of a text, in their order. */
export const fromText = (lines: Line[], isLearning: (line: Line) => boolean): Phrase[] =>
  lines
    .filter(({ isSkipped, text }) => !isSkipped && isSayable(text, text))
    .map((line) => ({ english: '', french: '', isLearning: isLearning(line), line }));

/** What is learned comes again after this many others, and then once more. */
const again = [4, 12];
/** Puts in what comes again. Nothing is asked twice in a row. */
export function inTurn(phrases: Phrase[]): Phrase[] {
  const all: Phrase[] = [];
  const later: { at: number; phrase: Phrase }[] = [];
  let next = 0;
  while (next < phrases.length || later.length > 0) {
    const due = later.findIndex(
      ({ at, phrase }) => phrase !== all.at(-1) && (at <= all.length || next >= phrases.length),
    );
    if (due >= 0) {
      all.push(later.splice(due, 1)[0].phrase);
    } else if (next < phrases.length) {
      const phrase = phrases[next++];
      if (phrase.isLearning) again.forEach((after) => later.push({ at: all.length + after, phrase }));
      all.push(phrase);
    } else break;
  }
  return all;
}
