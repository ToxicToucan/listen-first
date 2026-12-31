/** Words that are kept for learning, and when each should come back. */

export type StudyWord = {
  id: string;
  word: string;
  meaning: string;
  /** The sentence it stood in, and that sentence in English. */
  line: string;
  english: string;
  at: number;
  /** How often it was known in a row. */
  known: number;
  due: number;
};

const day = 86_400_000;
/** Days until a word comes back, by how often it was known in a row. */
const waits = [0, 1, 3, 7, 16, 35, 90];

export function answered(word: StudyWord, isKnown: boolean, now: number): StudyWord {
  const known = isKnown ? word.known + 1 : 0;
  return { ...word, known, due: now + waits[Math.min(known, waits.length - 1)] * day };
}

export const dueNow = (words: StudyWord[], now: number) =>
  words.filter(({ due }) => due <= now).sort((a, b) => a.due - b.due);

/** For Anki: one card on each row, with the front, the back and the sentence, between tabs. */
export function cardsOf(words: StudyWord[]): string {
  const cell = (text: string) => text.replace(/[\t\r\n]+/g, ' ').replace(/</g, '&lt;');
  const rows = words.map(({ word, meaning, line, english }) =>
    [word, meaning, line, english].map(cell).join('\t'),
  );
  return ['#separator:tab', '#html:true', '#columns:French\tEnglish\tSentence\tTranslation', ...rows].join(
    '\n',
  );
}
