/** Words and sentences that are kept for learning, and when each should come back. */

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
  /** The base form, as "manger" for "mange". Words that were kept before it was written down have none. */
  base?: string;
  /** Marked as known. It stays here for when that changes, and isn't practiced. */
  isKnown?: boolean;
  /** A whole sentence. It is in `word` and `line`, and its English in `meaning` and `english`. */
  isSentence?: boolean;
};

const day = 86_400_000;
/** Days until a word comes back, by how often it was known in a row. */
const waits = [0, 1, 3, 7, 16, 35, 90];

export function answered(word: StudyWord, isKnown: boolean, now: number): StudyWord {
  const known = isKnown ? word.known + 1 : 0;
  return { ...word, known, due: now + waits[Math.min(known, waits.length - 1)] * day };
}

export const dueNow = (words: StudyWord[], now: number) =>
  words.filter(({ due, isKnown }) => !isKnown && due <= now).sort((a, b) => a.due - b.due);

/** For Anki: one card on each row, with the front, the back and the sentence, between tabs. */
export function cardsOf(words: StudyWord[]): string {
  const cell = (text: string) => text.replace(/[\t\r\n]+/g, ' ').replace(/</g, '&lt;');
  const rows = words
    .filter(({ isKnown }) => !isKnown)
    // A sentence is the front of its card already.
    .map(({ word, meaning, line, english, isSentence }) =>
      [word, meaning, ...(isSentence ? ['', ''] : [line, english])].map(cell).join('\t'),
    );
  return ['#separator:tab', '#html:true', '#columns:French\tEnglish\tSentence\tTranslation', ...rows].join(
    '\n',
  );
}
