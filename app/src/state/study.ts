/** The words that are kept for learning. */

import { randomUUID } from 'expo-crypto';

import { answered, cardsOf, type StudyWord } from '@/domain/study';
import { shareFile } from '@/files/send';
import { library } from '@/storage/library';

import { tell } from './desk';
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

export async function keepWord(word: Pick<StudyWord, 'word' | 'meaning' | 'line' | 'english'>) {
  await readStudy();
  if (isKept(study.get().words, word.word)) return;
  const now = Date.now();
  const kept: StudyWord = { ...word, id: randomUUID(), at: now, known: 0, due: now };
  study.set({ words: [kept, ...study.get().words] });
  await library.setStudyWord(kept);
}

export async function answerWord(word: StudyWord, isKnown: boolean) {
  const next = answered(word, isKnown, Date.now());
  study.set({ words: study.get().words.map((one) => (one.id === word.id ? next : one)) });
  await library.setStudyWord(next);
}

export async function dropWord(word: StudyWord) {
  study.set({ words: study.get().words.filter(({ id }) => id !== word.id) });
  await library.removeStudyWord(word.id);
  tell(`“${word.word}” is gone`, () => {
    study.set({ words: [word, ...study.get().words].sort((a, b) => b.at - a.at) });
    void library.setStudyWord(word);
  });
}

export const sendToAnki = () =>
  shareFile('French words.txt', cardsOf(study.get().words)).catch(() =>
    tell('That file can’t be shared here.'),
  );
