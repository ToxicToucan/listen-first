/** A small lesson for a word: how it is used, two sentences, what goes wrong, and a way to remember it. They are our own, in assets/french. */

import { bareWord } from './dictionary';

export type Lesson = {
  use: string;
  watch: string;
  memory: string;
  says: { french: string; literal: string; english: string }[];
};

export function lessonsIn(text: string): Map<string, Lesson> {
  const lessons = new Map<string, Lesson>();
  for (const part of text.trim().split(/\n\s*\n/)) {
    const [name, ...rows] = part.split('\n');
    const all = (kind: string) =>
      rows.filter((row) => row.startsWith(`${kind}: `)).map((row) => row.slice(kind.length + 2).trim());
    const says = all('say').map((row) => {
      const [french = '', literal = '', english = ''] = row.split('|').map((one) => one.trim());
      return { french, literal, english };
    });
    lessons.set(bareWord(name), {
      use: all('use')[0] ?? '',
      watch: all('watch')[0] ?? '',
      memory: all('mem')[0] ?? '',
      says,
    });
  }
  return lessons;
}
