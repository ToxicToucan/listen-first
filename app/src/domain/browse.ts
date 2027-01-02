/** The words of a deck as a list to look through. */

import { nameOf, type DeckWord } from './deck';

export type Order = 'deck' | 'letters';

/** "Élève" is found with "eleve". */
const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/œ/g, 'oe')
    .replace(/’/g, "'")
    .trim();

/** In French or English. A word that is just this comes first, then those that start with it. */
export function listed(words: DeckWord[], asked: string, order: Order): DeckWord[] {
  const all = words.map((word) => ({ word, name: plain(nameOf(word)) }));
  if (order === 'letters') all.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  const wanted = plain(asked);
  if (!wanted) return all.map(({ word }) => word);
  const starts = new RegExp(`(?:^|[^a-z])${wanted.replace(/[^a-z0-9 ]/g, '.')}`);
  const rankOf = ({ word, name }: (typeof all)[number]) => {
    const meaning = plain(word.meaning);
    const isWhole = meaning
      .split(/[^a-z' ]+/)
      .some((one) => one.trim().replace(/^(?:to|a|an|the) /, '') === wanted);
    if (name === wanted) return 0;
    if (isWhole) return 1;
    if (name.startsWith(wanted)) return 2;
    if (starts.test(meaning) || word.forms.some((form) => plain(form).startsWith(wanted))) return 3;
    return -1;
  };
  return all
    .map((one) => ({ ...one, rank: rankOf(one) }))
    .filter(({ rank }) => rank >= 0)
    .sort((a, b) => a.rank - b.rank)
    .map(({ word }) => word);
}
