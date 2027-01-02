/**
 * How a word of the dictionary sounds, in signs. `scripts/french-sounds.py` makes the list from Wiktionary, and the
 * words of the course have their own. A word without a sure sound has none.
 */

import { signsOf } from './course/pronounced';
import { bareWord } from './dictionary';

/** `kind` is what the word is in its sentence, as "v" for a verb: "est" is /ɛ/ there, and /ɛst/ for the east. */
export function soundOfWord(list: string, word: string, kind?: string): string | null {
  const name = bareWord(word);
  const at = list.startsWith(`${name}\t`) ? 0 : list.indexOf(`\n${name}\t`) + 1;
  const isThere = at > 0 || list.startsWith(`${name}\t`);
  const end = list.indexOf('\n', at);
  const sounds = isThere
    ? list
        .slice(at, end < 0 ? undefined : end)
        .split('\t')
        .slice(1)
    : [];
  if (sounds.length > 1) return sounds.find((one) => one.startsWith(`${kind}:`))?.slice(2) ?? null;
  return signsOf(name.replace(/'/g, '’')) ?? sounds[0] ?? null;
}
