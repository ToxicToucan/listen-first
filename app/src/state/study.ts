/** The words and sentences that are kept for learning. */

import { randomUUID } from 'expo-crypto';

import { allLessons } from '@/domain/course';
import { nameOf, type DeckWord } from '@/domain/deck';
import { baseIn, baseOf, marksOf, type Mark, type Marks } from '@/domain/known';
import { answered, cardsOf, type StudyWord } from '@/domain/study';
import { shareFile } from '@/files/send';
import { library } from '@/storage/library';

import { tell } from './desk';
import { browsing } from './browsing';
import { decks } from './deck';
import { keep } from './keep';
import { store } from './store';

export const study = store<{ words: StudyWord[] }>({ words: [] });

let reading: Promise<void> | null = null;
export const readStudy = () =>
  (reading ??= library.studyWords().then(
    (words) => study.set({ words }),
    () => void (reading = null),
  ));

const bare = (word: string) => word.toLowerCase().replace(/’/g, "'");
export const isKept = (words: StudyWord[], word: string) =>
  words.some((one) => !one.isSentence && bare(one.word) === bare(word));
export const isSentenceKept = (words: StudyWord[], french: string) =>
  words.some(({ word, isSentence }) => isSentence && word === french.trim());

type NewWord = Pick<StudyWord, 'word' | 'meaning' | 'line' | 'english' | 'base'>;
export async function keepWord(word: NewWord) {
  await readStudy();
  if (isKept(study.get().words, word.word)) return;
  const now = Date.now();
  const kept: StudyWord = { ...word, id: randomUUID(), at: now, known: 0, due: now };
  study.set({ words: [kept, ...study.get().words] });
  await keep(`word ${kept.id}`, () => library.setStudyWord(kept));
}
/** A whole sentence. It is practiced with the words, and Say it first asks it under Sentences. */
export async function keepSentence({ french, english }: { french: string; english: string }) {
  await readStudy();
  const [word, meaning] = [french.trim(), english.trim()];
  if (!word || !meaning || isSentenceKept(study.get().words, word)) return;
  const now = Date.now();
  const kept: StudyWord = {
    ...{ word, meaning, line: word, english: meaning },
    ...{ id: randomUUID(), at: now, known: 0, due: now, isSentence: true },
  };
  study.set({ words: [kept, ...study.get().words] });
  if (!(await keep(`word ${kept.id}`, () => library.setStudyWord(kept)))) return;
  tell('The sentence is in My words', () => void dropWord(kept, false));
}

export async function answerWord(word: StudyWord, isKnown: boolean) {
  const next = answered(word, isKnown, Date.now());
  study.set({ words: study.get().words.map((one) => (one.id === word.id ? next : one)) });
  await keep(`word ${next.id}`, () => library.setStudyWord(next));
}

// ---- New, learning and known

let marked: { words: StudyWord[]; hasBooks: boolean; marks: Marks } | null = null;
/** The marks of all words, worked out again only when a word changed. A page has to give the words it shows. */
export function marksNow(words = study.get().words): Marks {
  const dictionary = browsing.get().books?.dictionary ?? null;
  if (marked?.words !== words || marked.hasBooks !== !!dictionary)
    marked = { words, hasBooks: !!dictionary, marks: marksOf(words, dictionary) };
  return marked.marks;
}

let ranked: { of: unknown[]; ranks: Map<string, number> } | null = null;
/** How common words are, from the lists there are: our own common words, the decks, and then the lessons. */
export function ranksNow(all = decks.get().all): Map<string, number> {
  const { books } = browsing.get();
  if (ranked && ranked.of[0] === books && ranked.of[1] === all) return ranked.ranks;
  const ranks = new Map<string, number>();
  const add = (name: string) => {
    const base = baseOf(name, books?.dictionary.of(name) ?? []);
    if (!ranks.has(base)) ranks.set(base, ranks.size);
  };
  books?.basics.forEach((word) => add(nameOf(word)));
  // A deck is sorted by how common its words are, and the lessons by how hard.
  all.forEach(({ file }) => file.words.forEach((word) => add(nameOf(word))));
  for (const { parts } of allLessons)
    for (const part of parts) if (part.kind === 'words') part.rows.forEach(({ fr }) => add(bareName(fr)));
  ranked = { of: [books, all], ranks };
  return ranks;
}
/** "Un chat" is "chat" here. */
const bareName = (text: string) => text.replace(/^(?:un|une|le|la|les|des|l’)[\s\u00a0]*/i, '');

export function deckMark(word: DeckWord): Mark {
  const name = nameOf(word);
  return marksNow().get(baseOf(name, browsing.get().books?.dictionary.of(name) ?? [])) ?? 'new';
}

/** New takes a word out, learning is what Keep does, and a known one stays here without being practiced. */
export async function markWord(word: NewWord & { base: string }, mark: Mark) {
  await readStudy();
  const dictionary = browsing.get().books?.dictionary ?? null;
  const old = study.get().words.find((one) => !one.isSentence && baseIn(one, dictionary) === word.base);
  if (mark === 'new') return old && dropWord(old);
  const now = Date.now();
  const isKnown = mark === 'known';
  const next: StudyWord = old
    ? { ...old, isKnown, due: now }
    : { ...word, id: randomUUID(), at: now, known: 0, due: now, isKnown };
  const { words } = study.get();
  study.set({ words: old ? words.map((one) => (one === old ? next : one)) : [next, ...words] });
  await keep(`word ${next.id}`, () => library.setStudyWord(next));
}

export async function dropWord(word: StudyWord, isTold = true) {
  study.set({ words: study.get().words.filter(({ id }) => id !== word.id) });
  await keep(`word ${word.id}`, () => library.removeStudyWord(word.id));
  if (!isTold) return tell(null);
  tell(word.isSentence ? 'The sentence is gone' : `“${word.word}” is gone`, () => {
    study.set({ words: [word, ...study.get().words].sort((a, b) => b.at - a.at) });
    void keep(`word ${word.id}`, () => library.setStudyWord(word));
  });
}

export const sendToAnki = () =>
  shareFile('French words.txt', cardsOf(study.get().words)).catch(() =>
    tell('That file can’t be shared here.'),
  );
