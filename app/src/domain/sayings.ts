/** "Say it like this": words that a voice gets wrong, and how the player of the app wants them said. */

import type { Line } from './text';

export type Saying = { word: string; say: string };

const bareOf = (word: string) =>
  /[\p{L}\p{N}](?:.*[\p{L}\p{N}])?/su.exec(word)?.[0].toLowerCase().replace(/’/g, "'") ?? '';

/** The word of a line without the signs around it, or an empty text. */
export const keyOf = bareOf;

/** The same lines, with the words said as they were asked for. A line without one of them stays the same object. */
export function withSayings<T extends Line>(lines: T[], sayings: Saying[]): T[] {
  if (sayings.length === 0) return lines;
  const all = new Map(sayings.map(({ word, say }) => [bareOf(word), say]));
  return lines.map((line) => {
    let isChanged = false;
    const words = line.words.map((word) => {
      const shown = line.text.slice(word.from, word.to);
      const bare = bareOf(shown);
      const own = all.get(bare);
      // "Orla's" is still Orla.
      const [, name, ending] = own ? [] : (/^(.+?)('s|s')$/.exec(bare) ?? []);
      const say = own ?? (name && all.has(name) ? `${all.get(name)}${ending}` : null);
      if (!say) return word;
      isChanged = true;
      const [before, after] = [/^[^\p{L}\p{N}]*/u, /[.,;:!?…"”’)\]]*$/u].map(
        (edge) => edge.exec(shown)?.[0] ?? '',
      );
      return { ...word, say: `${before}${say}${after}` };
    });
    return isChanged ? { ...line, words } : line;
  });
}
