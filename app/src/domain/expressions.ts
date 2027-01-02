/** Words that mean something else together than one by one, such as "bande dessinée". */

import { bareWord, Dictionary, isSame, small } from './dictionary';
import { literalOf, meaningsOf, partsOf, type Part } from './gloss';

/** The dictionary leaves out some forms: "dessinée" is "dessiné" there. */
export const knownForm = (word: string, dictionary: Dictionary): string =>
  [word, word.replace(/s$/, ''), word.replace(/es?$/, '')].find(dictionary.has) ?? word;
/** These say nothing word for word. */
export const noLiteral: Record<string, string> = {
  'parce que': 'because',
  'il y a': 'there is',
  'il y avait': 'there was',
  'y a-t-il': 'is there',
  'quand même': 'still',
  'afin que': 'so that',
  'afin de': 'in order to',
  'tandis que': 'while',
  'tant pis': 'too bad',
};

const longestExpression = 5;
/** Two small words are only one expression when it is one of these. "De la" isn't. */
const smallExpressions = new Set(['parce que', 'quand même', 'tout le', 'un peu', 'du coup', 'des fois']);
/** In nearly every sentence these are only their words: "ta mère" is your mother. */
const plainOnes = new Set([
  'pas japonais',
  'dire que',
  'au lit',
  'ça a été',
  'ta mère',
  'sa mère',
  'rien à faire',
  'nombre de',
  'pas de ça',
  'je ne sais pas',
  'je ne comprends pas',
  "je t'aime",
  'aller au lit',
  'jour et nuit',
  'pour être franc',
  'il faut le faire',
  'site web',
]);
const starters = new Set([
  'le',
  'la',
  'les',
  "l'",
  'un',
  'une',
  'du',
  'des',
  'ce',
  'je',
  'tu',
  'il',
  'on',
  'ça',
]);
const slang = /^\((?:\w+, )*(?:informal|colloquial|vulgar|slang|derogatory)\b|^used\b/i;

/** "Tasse de thé" is a cup of tea, which its words say by themselves. "Pomme de terre" is no apple. */
function isNew(word: string, inside: Part[], dictionary: Dictionary): boolean {
  const each = inside.map((one) => [
    ...(literalOf(one.word, '', { from: 0, to: 0 }) ?? []),
    ...dictionary.of(knownForm(one.word, dictionary)).flatMap(({ meanings }) => meanings.slice(0, 4)),
  ]);
  // Small words, such as "de", don't have to come back. "S'il te plaît" is no plain "pleases", though.
  const isBig = inside.map(({ word: one }) => {
    const own = literalOf(one, '', { from: 0, to: 0 }) ?? meaningsOf(one);
    return own === null || !(own.some((meaning) => small.has(meaning)) || /^(?:ne|n['’]|pas)$/i.test(one));
  });
  return !dictionary
    .of(word)
    .some(({ meanings }) => meanings[0].split(/[;,]/).some((meaning) => isSame(meaning, each, isBig)));
}

/** "La ferme" is a farm before it is "shut up", and "un coup" is seldom "used to soften an order". */
function isExpression(word: string, inside: Part[], dictionary: Dictionary): boolean {
  if (!dictionary.has(word) || plainOnes.has(bareWord(word))) return false;
  if (bareWord(word) in noLiteral || smallExpressions.has(bareWord(word))) return true;
  if (!isNew(word, inside, dictionary)) return false;
  if (inside.length > 2) return true;
  if (inside.every((one) => meaningsOf(one.word))) return false;
  if (!starters.has(bareWord(inside[0].word))) return true;
  return dictionary
    .of(word)
    .some(({ kind, meanings }) => kind !== 'v' && kind !== 'i' && !meanings.every((one) => slang.test(one)));
}

/**
 * The parts of a sentence, where a fixed expression such as "bande dessinée" is one. The longest wins: "un coup
 * d'essai" is "un" and "coup d'essai", and not "un coup" and a rest.
 */
export function wordsOf(french: string, dictionary: Dictionary): Part[] {
  const parts = partsOf(french);
  const lengths = parts.map(() => 1);
  const isTaken = parts.map(() => false);
  for (let count = longestExpression; count > 1; count--) {
    for (let at = 0; at + count <= parts.length; at++) {
      if (isTaken.slice(at, at + count).some(Boolean)) continue;
      const inside = parts.slice(at, at + count);
      const word = french.slice(inside[0].from, inside[count - 1].to);
      if (!isExpression(word, inside, dictionary)) continue;
      isTaken.fill(true, at, at + count);
      lengths[at] = count;
    }
  }
  const found: Part[] = [];
  for (let at = 0; at < parts.length; at += lengths[at]) {
    const [from, to] = [parts[at].from, parts[at + lengths[at] - 1].to];
    found.push({ from, to, word: french.slice(from, to) });
  }
  return found;
}
