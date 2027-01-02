/** The words that are kept for learning. */

import { randomUUID } from 'expo-crypto';

import { nameOf, type DeckWord } from '@/domain/deck';
import { baseIn, baseOf, marksOf, type Mark, type Marks } from '@/domain/known';
import { answered, cardsOf, type StudyWord } from '@/domain/study';
import { shareFile } from '@/files/send';
import { library } from '@/storage/library';

import { tell } from './desk';
import { browsing } from './browsing';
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
  words.some((one) => bare(one.word) === bare(word));

type NewWord = Pick<StudyWord, 'word' | 'meaning' | 'line' | 'english' | 'base'>;
export async function keepWord(word: NewWord) {
  await readStudy();
  if (isKept(study.get().words, word.word)) return;
  const now = Date.now();
  const kept: StudyWord = { ...word, id: randomUUID(), at: now, known: 0, due: now };
  study.set({ words: [kept, ...study.get().words] });
  await keep(`word ${kept.id}`, () => library.setStudyWord(kept));
}

export async function answerWord(word: StudyWord, isKnown: boolean) {
  const next = answered(word, isKnown, Date.now());
  study.set({ words: study.get().words.map((one) => (one.id === word.id ? next : one)) });
  await keep(`word ${next.id}`, () => library.setStudyWord(next));
}

// ---- New, learning and known

let marked: { words: StudyWord[]; hasBooks: boolean; marks: Marks } | null = null;
/** The marks of all words. They are worked out again only when a word changed. */
export function marksNow(): Marks {
  const { words } = study.get();
  const dictionary = browsing.get().books?.dictionary ?? null;
  if (marked?.words !== words || marked.hasBooks !== !!dictionary)
    marked = { words, hasBooks: !!dictionary, marks: marksOf(words, dictionary) };
  return marked.marks;
}

export function deckMark(word: DeckWord): Mark {
  const name = nameOf(word);
  return marksNow().get(baseOf(name, browsing.get().books?.dictionary.of(name) ?? [])) ?? 'new';
}

/** New takes a word out, learning is what Keep does, and a known one stays here without being practiced. */
export async function markWord(word: NewWord & { base: string }, mark: Mark) {
  await readStudy();
  const dictionary = browsing.get().books?.dictionary ?? null;
  const old = study.get().words.find((one) => baseIn(one, dictionary) === word.base);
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

export async function dropWord(word: StudyWord) {
  study.set({ words: study.get().words.filter(({ id }) => id !== word.id) });
  await keep(`word ${word.id}`, () => library.removeStudyWord(word.id));
  tell(`“${word.word}” is gone`, () => {
    study.set({ words: [word, ...study.get().words].sort((a, b) => b.at - a.at) });
    void keep(`word ${word.id}`, () => library.setStudyWord(word));
  });
}

export const sendToAnki = () =>
  shareFile('French words.txt', cardsOf(study.get().words)).catch(() =>
    tell('That file can’t be shared here.'),
  );
