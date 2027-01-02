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

/** Endings of verbs and how they sound. The silent ones only tell about each other: "lève" says nothing of "levons". */
const silent = ['e', 'es', 'ent'];
const spoken: Record<string, string> = {
  ...{ ez: 'e', er: 'e', é: 'e', ai: 'e', ais: 'ɛ', ait: 'ɛ', aient: 'ɛ' },
  ...{ ons: 'ɔ̃', ont: 'ɔ̃', ant: 'ɑ̃', ions: 'jɔ̃', iez: 'je' },
  ...{ a: 'a', as: 'a', âmes: 'am', âtes: 'at', èrent: 'ɛʁ' },
  ...{ i: 'i', is: 'i', it: 'i', îmes: 'im', îtes: 'it', irent: 'iʁ' },
  ...{ u: 'y', us: 'y', ut: 'y', ûmes: 'ym', ûtes: 'yt', urent: 'yʁ' },
  ...{ ins: 'ɛ̃', int: 'ɛ̃', înmes: 'ɛ̃m', întes: 'ɛ̃t', inrent: 'ɛ̃ʁ' },
};
const endings = [...silent, ...Object.keys(spoken)].sort((a, b) => b.length - a.length);
const hasCluster = (stem: string) => /[bcdfgptv][lr]$/.test(stem);
const nasal = /[ɑɛɔœ]̃$/u;

/**
 * How a form of a verb sounds. Where the list has none, a form with the same beginning tells it: "levons" is "levez"
 * with another ending. Null when there is none either.
 */
export function soundOfForm(
  list: string,
  word: string,
  known = (one: string) => soundOfWord(list, one, 'v'),
) {
  const own = known(word);
  if (own) return own;
  const quiet = (stem: string) => {
    for (const end of silent) {
      const sound = known(stem + end);
      if (sound && !nasal.test(sound)) return sound;
    }
    return null;
  };
  for (const end of endings) {
    if (!word.endsWith(end) || word.length === end.length) continue;
    const stem = word.slice(0, -end.length);
    if (silent.includes(end)) {
      const sound = quiet(stem) ?? steady(stem, known);
      if (sound) return sound;
      continue;
    }
    const begin =
      beginning(stem, known) ?? quiet(stem) ?? infinitive(stem, known) ?? future(stem, known, quiet);
    if (!begin) continue;
    let sound = spoken[end];
    if (sound.startsWith('j') && hasCluster(stem)) sound = `i${sound}`;
    // "Crie" and then "crions", with a glide between the two vowels.
    else if (begin.endsWith('i') && !sound.startsWith('j')) sound = `j${sound}`;
    return begin + sound;
  }
  return null;
}
type Known = (word: string) => string | null;

/** "Invite" from "inviter". Not with an e or an o before the end, which may change: "lever" and "lève". */
function steady(stem: string, known: Known): string | null {
  if (!/(?:[aiu])[^aeiouyéèêëôœ]+$/.test(stem)) return null;
  const sound = beginning(stem, known);
  return sound && /[^aeiouyøœəɛɔɑ̃wɥj]$/u.test(sound) ? sound : null;
}
/** From a form with another ending that is heard. */
function beginning(stem: string, known: Known): string | null {
  for (const [end, sound] of Object.entries(spoken)) {
    // "Parler" is no "parl" with the "er" of "parlerai".
    const whole = known(stem + end);
    const said = sound.startsWith('j') && hasCluster(stem) ? `i${sound}` : sound;
    if (whole?.endsWith(said) && whole.length > said.length) return whole.slice(0, -said.length);
  }
  // "Mangeons" is "mangez", and "commençons" is "commencez".
  if (stem.endsWith('ge')) return beginning(stem.slice(0, -1), known);
  if (stem.endsWith('ç')) return beginning(`${stem.slice(0, -1)}c`, known);
  return null;
}
/** "Dormirons" starts like "dormir". */
function infinitive(stem: string, known: Known): string | null {
  const sound = stem.endsWith('ir') ? known(stem) : null;
  return sound?.endsWith('iʁ') ? sound : null;
}
/** "Lèverai" is "lève" and then "rai". The e is only heard where it parts three consonants, or two r. */
function future(stem: string, known: Known, quiet: (stem: string) => string | null): string | null {
  if (!stem.endsWith('er')) return null;
  const short = stem.slice(0, -2);
  const sound = quiet(short) ?? beginning(short, known);
  if (!sound) return null;
  return `${sound}${/[^aeiouyøœəɛɔɑ̃][^aeiouyøœəɛɔɑ̃]$|ʁ$/u.test(sound) ? 'ə' : ''}ʁ`;
}
