/** What the words of grammar mean, for someone who never learned them, and which of them stand beside a word. */

import { genderNames, kindNames, type Entry } from './dictionary';

export type Term = { name: string; about: string; french: string; english: string };

const terms: Term[] = [
  {
    name: 'noun',
    about:
      'A word for a person, a thing or an idea. In French each one is masculine or feminine, so it is best learned with “un” or “une”.',
    french: 'Une lampe et un livre.',
    english: 'A lamp and a book.',
  },
  {
    name: 'masculine',
    about:
      'It goes with “un” and “le”, and words that describe it take their short form. For things it is only a group, and has nothing to do with men.',
    french: 'Un petit jardin.',
    english: 'A small garden.',
  },
  {
    name: 'feminine',
    about:
      'It goes with “une” and “la”, and most words that describe it get an e. For things it is only a group, and has nothing to do with women.',
    french: 'Une petite lampe.',
    english: 'A small lamp.',
  },
  {
    name: 'verb',
    about: 'What someone does, or what goes on. Its ending changes with who does it and when.',
    french: 'Je parle, nous parlons.',
    english: 'I speak, we speak.',
  },
  {
    name: 'adjective',
    about:
      'Says what something is like. It changes with its noun, and most come after it: literally “a house green”.',
    french: 'Une maison verte.',
    english: 'A green house.',
  },
  {
    name: 'adverb',
    about: 'Says how, when, where or how much. Many end in “-ment”, as English ones end in “-ly”.',
    french: 'Elle marche lentement.',
    english: 'She walks slowly.',
  },
  {
    name: 'pronoun',
    about: 'Stands in for a person or a thing, so the name isn’t said again: “la” is “her” here.',
    french: 'Je la vois.',
    english: 'I see her.',
  },
  {
    name: 'preposition',
    about: 'A small word that says how two things belong together: where, when, or with whom.',
    french: 'Le livre est dans le sac.',
    english: 'The book is in the bag.',
  },
  {
    name: 'conjunction',
    about: 'Joins words, or two parts of a sentence, such as “and”, “but” and “because”.',
    french: 'Il pleut, mais je sors.',
    english: 'It’s raining, but I’m going out.',
  },
  {
    name: 'determiner',
    about: 'Stands before a noun and says which one, whose or how many, such as “the”, “my” and “this”.',
    french: 'Mon livre est sur cette table.',
    english: 'My book is on this table.',
  },
  {
    name: 'number',
    about: 'Says how many, or which place in a row.',
    french: 'J’ai deux sœurs.',
    english: 'I have two sisters.',
  },
  {
    name: 'exclamation',
    about: 'Said by itself, to greet someone or to show a feeling.',
    french: 'Aïe ! Ça fait mal.',
    english: 'Ouch! That hurts.',
  },
  {
    name: 'expression',
    about: 'Words that mean something together that they don’t mean one by one: literally “all at blow”.',
    french: 'Tout à coup, il pleut.',
    english: 'Suddenly, it’s raining.',
  },
  {
    name: 'contraction',
    about: 'Two small words that became one: “au” is “à” and “le”.',
    french: 'Je vais au marché.',
    english: 'I’m going to the market.',
  },
];
export const termOf = (name: string): Term | undefined => terms.find((one) => one.name === name);

/** A kind of word with its genders, as "noun" with "feminine". */
export type Label = { kind: string; genders: string[] };

const gendersOf = ({ gender }: Entry) =>
  (gender === 'b' ? ['m', 'f'] : [gender]).flatMap((one) => genderNames[one] ?? []);

/** What stands under a word. `isMixed` says that it depends on the meaning, so each of them needs its own. */
export function labelsOf(entries: Entry[]): { labels: Label[]; isMixed: boolean } {
  const labels = new Map<string, Label>();
  const all = new Set<string>();
  for (const entry of entries) {
    const kind = kindNames[entry.kind];
    if (!kind) continue;
    all.add(`${entry.kind} ${entry.gender}`);
    const label = labels.get(kind) ?? { kind, genders: [] };
    labels.set(kind, { kind, genders: [...new Set([...label.genders, ...gendersOf(entry)])] });
  }
  return { labels: [...labels.values()], isMixed: all.size > 1 };
}
