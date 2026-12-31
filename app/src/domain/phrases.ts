/**
 * Which words of a sentence belong to which words of its translation. The translator carries a mark on each word
 * over to the other side, and words whose marks land together are one phrase. What isn't sure stays plain.
 */

/** A piece of the translation, and the first and last word it came from. */
export type Mark = { from: number; to: number; first: number; last: number };
export type Piece = { from: number; to: number; phrase: number };
/** `words` has the phrase of each word, or -1. `pieces` are the parts of the translation that belong to a phrase. */
export type Phrases = { words: number[]; pieces: Piece[]; count: number };

/** More words than this in one phrase explain nothing. */
const longest = 6;

export function phrasesOf(count: number, translation: string, marks: Mark[]): Phrases {
  const home = Array.from({ length: count }, (_, word) => word);
  const rootOf = (word: number): number => (home[word] === word ? word : rootOf(home[word]));
  const good = marks
    .filter(({ from, to, first, last }) => to > from && first >= 0 && last >= first && last < count)
    .sort((a, b) => a.from - b.from);
  for (const { first, last } of good)
    for (let word = first + 1; word <= last; word++) home[rootOf(word)] = rootOf(first);

  // Neighbors of one phrase become one piece, over the space between them.
  const joined: { from: number; to: number; root: number }[] = [];
  for (const { from, to, first } of good) {
    const last = joined.at(-1);
    const root = rootOf(first);
    if (last?.root === root && !/[\p{L}\p{N}]/u.test(translation.slice(last.to, from))) last.to = to;
    else joined.push({ from, to, root });
  }

  const none: Phrases = { words: home.map(() => -1), pieces: [], count: 0 };
  const numbers = new Map<number, number>();
  for (const { from, to, root } of joined) {
    const size = home.filter((_, word) => rootOf(word) === root).length;
    // In two places, or nearly the whole sentence: that is a guess and not a match.
    const isSure =
      joined.filter((one) => one.root === root).length === 1 &&
      size <= longest &&
      (count <= 3 || size < count * 0.7);
    const bare = trimmed(translation, from, to);
    if (!isSure || !bare) continue;
    numbers.set(root, numbers.size);
    none.pieces.push({ ...bare, phrase: numbers.get(root)! });
  }
  return { ...none, words: home.map((_, word) => numbers.get(rootOf(word)) ?? -1), count: numbers.size };
}

/** Without the signs around it, which get no color. */
export function trimmed(text: string, from: number, to: number): { from: number; to: number } | null {
  const inside = /[\p{L}\p{N}](?:.*[\p{L}\p{N}])?/su.exec(text.slice(from, to));
  return inside && { from: from + inside.index, to: from + inside.index + inside[0].length };
}
