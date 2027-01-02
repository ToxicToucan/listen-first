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
/** Something longer than a word is being said, on this page or from the text. */
export const isReading = (): boolean => {
  const { sample, status } = narrator.now;
  return sample === null ? status === 'playing' : !sample.startsWith('word');
};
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

/** Where the translation was when it stopped, to go on from the same word. The narrator keeps its own. */
let rest: { line: number; language: Language; letter: number } | null = null;

/** It keeps the place. */
export function stopSaying() {
  const said = saidNow();
  if (!said) return;
  if (narrator.now.sample === null) return narrator.pause();
  const line = getDesk().lines[said.line];
  const letter = (line && lineOn(said.language, line, foundFor(line))?.words[said.word]?.from) ?? 0;
  rest = { line: said.line, language: said.language, letter };
  narrator.hush();
  narrator.seek(said.line);
}

/** Goes on where it stopped. */
export function goOn(language: Language) {
  const { lines } = getDesk();
  const { status, line } = narrator.now;
  const isOwn = lines[line]?.language === language;
  // After the last sentence it starts again.
  const isOver = status === 'finished' && line >= lines.length - 1;
  if (isOwn && (status === 'paused' || isOver)) return narrator.play();
  const letter = rest?.line === line && rest.language === language ? rest.letter : 0;
  sayFrom(isOver ? 0 : line, language, letter);
}

/** So many words into a sentence, back starts the same one again. */
const begun = 2;
/** The sentence before or after this one that isn't skipped, or null. */
export function lineBeside(from: number, step: 1 | -1): number | null {
  const { lines } = getDesk();
  let at = from + step;
  while (lines[at]?.isSkipped) at += step;
  return lines[at] ? at : null;
}
/** One sentence back or forward. It goes on talking if it did, and else only the place moves. */
export function goBy(step: 1 | -1) {
  const said = saidNow();
  const at = lineNow();
  const isAgain = step < 0 && !!said && said.word > begun;
  const to = isAgain ? at : lineBeside(at, step);
  if (to === null) return;
  rest = null;
  if (said) sayFrom(to, said.language);
  else narrator.seek(to);
}
