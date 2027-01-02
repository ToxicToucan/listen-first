/** One sentence on Translate, said in either language: from any word of it, or only what is held, also again and again. */

import { within } from '@/domain/both';
import type { Language } from '@/domain/language';
import { linesIn, startOf, type Line } from '@/domain/text';

import { getDesk, narrator } from './desk';

type Range = { from: number; to: number };

/** So many seconds are quiet before a part starts again. */
export const loopRest = 0.7;
const nameOf = (language: Language) => `${language}.0`;
export const linesOfOne = (text: string, language: Language): Line[] =>
  recorded(text, language) ?? linesIn(text, language, language);

/** A sentence of a recording is played from there. The same words can be in it more than once. */
function recorded(text: string, language: Language): Line[] | null {
  const { lines } = getDesk();
  const here = narrator.now.line;
  let found: Line | null = null;
  let far = Infinity;
  lines.forEach((line, at) => {
    if (!line.heard || line.language !== language || Math.abs(at - here) >= far || line.text !== text) return;
    [found, far] = [line, Math.abs(at - here)];
  });
  return found && [{ ...(found as Line), id: `${language}.0:0`, para: `${language}.0` }];
}

/** What is said, kept to find the word it stopped at. */
let saying: { text: string; lines: Line[]; language: Language } | null = null;
let rest: { text: string; letter: number } | null = null;

type How = { from?: number; to?: number; loops?: boolean };

export function sayOne(text: string, language: Language, { from = 0, to = text.length, loops }: How = {}) {
  const all = linesOfOne(text, language);
  const lines = all.map((line) => within(line, from - startOf(line), to - startOf(line)));
  const last = lines.findLastIndex(({ words }) => words.some(({ say }) => say));
  if (last < 0) return;
  if (loops) lines[last] = { ...lines[last], rest: loopRest };
  saying = { text, lines: all, language };
  rest = null;
  narrator.previewFrom(nameOf(language), 0, (at) => (loops ? lines[at % lines.length] : (lines[at] ?? null)));
}

/** Where the word is that is said in these lines. A part that is said again has the same lines again. */
export function placeIn(lines: Line[], language: Language): Range | null {
  const { sample, sampleLine, sampleWord } = narrator.now;
  if (sample !== nameOf(language) || lines.length === 0) return null;
  const line = lines[sampleLine % lines.length];
  const word = line.words[sampleWord];
  const start = startOf(line);
  return word ? { from: start + word.from, to: start + word.to } : { from: 0, to: 0 };
}

/** Stops, and keeps the word for the next time. */
export function stopOne() {
  const at = saying && placeIn(saying.lines, saying.language);
  if (saying && at) rest = { text: saying.text, letter: at.from };
  narrator.hush();
}
/** The letter it stopped at in this text, or its start. */
export const restOf = (text: string): number => (rest?.text === text ? rest.letter : 0);
export function forgetRest() {
  rest = null;
}
