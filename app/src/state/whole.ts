/** Reads a whole text aloud while both languages are in view. */

import { lineOn, startingAt, wordAt } from '@/domain/both';
import type { Language } from '@/domain/language';
import type { Line } from '@/domain/text';

import { getDesk, narrator } from './desk';
import { askFor, translating, translationIn } from './translating';

/** What the voice is at: a line of the text, and the language it is said in. Null while it is quiet. */
export type Said = { line: number; word: number; language: Language } | null;

/** So many lines are translated before they are needed. */
const ahead = 4;
const nameOf = (language: Language) => `whole ${language}`;
/** The lines that are read. What is skipped has a place, but no voice. */
let order: number[] = [];

export function saidNow(): Said {
  const { sample, sampleLine, sampleWord, status, line, word } = narrator.now;
  for (const language of ['fr', 'en'] as const) {
    if (sample === nameOf(language)) return { line: order[sampleLine] ?? 0, word: sampleWord, language };
  }
  const own = getDesk().lines[line];
  return status === 'playing' && own ? { line, word, language: own.language } : null;
}
/** The line it is at, also while it is quiet. */
export const lineNow = (): number => saidNow()?.line ?? narrator.now.line;

const foundFor = ({ text, language }: Line) => translationIn(translating.get(), text, language);
/** Has this line translated, and the ones after it. */
export function getReady(from: number) {
  const { lines } = getDesk();
  for (let at = Math.min(from + ahead, lines.length - 1); at >= from; at--) {
    const { text, language } = lines[at];
    if (foundFor(lines[at]) === undefined) askFor(text, { language });
  }
}

/**
 * In the language of the text the usual voice reads, and the other one is said from the translation. `letter` is
 * where in the line it starts, in the language that is said.
 */
export function sayFrom(line: number, language: Language, letter = 0) {
  const { lines } = getDesk();
  if (!lines[line]) return;
  if (lines[line].language === language) return narrator.playFrom(line, wordAt(lines[line], letter));
  // The place goes along, for when the other language or the page that reads goes on.
  narrator.seek(line);
  order = lines.flatMap(({ isSkipped }, at) => (isSkipped && at !== line ? [] : [at]));
  const mine = order;
  narrator.previewFrom(nameOf(language), order.indexOf(line), (at) => {
    const next = lines[mine[at]];
    if (!next) return null;
    const found = foundFor(next);
    if (found === undefined) getReady(mine[at]);
    // What couldn't be translated is left out.
    if (found === null) return { ...next, text: '', words: [] };
    const other = lineOn(language, next, found);
    return other ? (mine[at] === line && letter > 0 ? startingAt(other, letter) : other) : undefined;
  });
}

/** It keeps the place. */
export function stopSaying() {
  const said = saidNow();
  if (!said) return;
  if (narrator.now.sample === null) return narrator.pause();
  narrator.hush();
  narrator.seek(said.line);
}
