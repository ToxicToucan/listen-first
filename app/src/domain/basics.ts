/**
 * Common words that decks often leave out, such as "se" and "que", with lessons of our own, in assets/french. They
 * look like the words of a deck, so the same pages show them.
 */

import { nameOf, type DeckWord } from './deck';
import { bareWord } from './dictionary';
import { lessonsIn, type Lesson } from './lessons';

export type Basics = { words: DeckWord[]; lessons: Map<string, Lesson> };

/** The first line of each has the word, what it means and its other forms: "un | a, one | une". */
export function basicsIn(text: string): Basics {
  const words: DeckWord[] = [];
  const parts = text.trim().split(/\n\s*\n/);
  const named = parts.map((part) => {
    const end = part.indexOf('\n');
    const [word = '', meaning = '', forms = ''] = part
      .slice(0, end)
      .split('|')
      .map((one) => one.trim());
    const all = forms.split(',').map((one) => one.trim());
    const own = { word, meaning, line: '', english: '', forms: all.filter(Boolean), isOurs: true };
    words.push(own);
    return nameOf(own) + part.slice(end);
  });
  return { words, lessons: lessonsIn(named.join('\n\n')) };
}

/** The word of a list that one of these is, by its name first and then by another form of it. */
export function placeIn(words: DeckWord[], names: string[]): number {
  for (const name of names.map(bareWord)) {
    const at = words.findIndex((one) => bareWord(nameOf(one)) === name);
    if (at >= 0) return at;
    const other = words.findIndex(({ forms }) => forms.some((form) => bareWord(form) === name));
    if (other >= 0) return other;
  }
  return -1;
}
