/**
 * What people say for things that are written short in French. Pokka reads French numbers, money and units by
 * itself, so this only has what it got wrong. Each word stays by itself, as in `spoken.ts`.
 */

import { romanNumber } from './roman';

/** Said like this wherever they stand, with the word before them when it is part of the same thing. */
const short: Record<string, string> = {
  'c.-à-d.': "c'est-à-dire",
  'cf.': 'voir',
  'env.': 'environ',
  'apr.': 'après',
  'av.': 'avant',
  'j.-c.': 'Jésus-Christ',
  'mmes.': 'mesdames',
  mmes: 'mesdames',
  mlles: 'mesdemoiselles',
  'qqch.': 'quelque chose',
  qqch: 'quelque chose',
  'qqn.': "quelqu'un",
  qqn: "quelqu'un",
  clef: 'clé',
  clefs: 'clés',
  'n°': 'numéro',
  nº: 'numéro',
  'n°s': 'numéros',
};
const beforeNumber: Record<string, string> = {
  'chap.': 'chapitre',
  'ch.': 'chapitre',
  'p.': 'page',
  'pp.': 'pages',
  'art.': 'article',
  'vol.': 'volume',
  'fig.': 'figure',
  'no.': 'numéro',
};
const beforeName: Record<string, string> = {
  Dr: 'Docteur',
  'Dr.': 'Docteur',
  Pr: 'Professeur',
  Me: 'Maître',
};

const counted =
  /^(?:chapitre|tome|partie|acte|scène|livre|volume|guerre|article|annexe|section|titre|phase|type|niveau|henri|louis|charles|françois|napoléon|philippe|jean|paul|pie|benoît|élisabeth|guillaume|georges|édouard|richard|jacques|alexandre|nicolas|pierre|léopold|albert|catherine)$/i;

const around = /^([("“‘'[«]*)(.*?)([)"”’'\],;:!?…»]*)$/su;
const mark = (tail: string) => /[!?…]/.exec(tail)?.[0] ?? /[,;:]/.exec(tail)?.[0] ?? (tail ? ',' : '');

/** What is said for each of these words. There are always as many as came in. */
export function sayFrench(words: string[]): string[] {
  return words.map((word, at) => {
    if (!word) return word;
    // "étudiant(e)s" and "étudiant·e·s" are said as if nothing was added.
    const plain = word.replace(
      /(?<=\p{L})(?:\((?:e|s|es|ne|le)\)|[·•](?:e|ne|le|rice|euse)(?:[·•](?=s))?)/gu,
      '',
    );
    const [, lead, core, tail] = around.exec(plain)!;
    const isLast = at === words.length - 1;
    const next = words[at + 1] ?? '';
    const before = words[at - 1] ?? '';
    const put = (text: string, after = mark(tail)) => `${/[([]/.test(lead) ? '(' : ''}${text}${after}`;
    const low = core.toLowerCase();

    if (low === 'p.' && /^ex\.?[,;:)]*$/i.test(next)) return put('par');
    if (/^ex\.?$/.test(low) && /^\(?p\.$/i.test(before)) return put('exemple');
    if (low === 'av.' && !/^J\.-C/i.test(next)) return word;
    if (Object.hasOwn(short, low)) return put(short[low], mark(tail) || (isLast ? '.' : ''));
    if (Object.hasOwn(beforeNumber, low) && /^\d/.test(next)) return put(beforeNumber[low]);
    if (Object.hasOwn(beforeName, core) && /^\p{Lu}\p{Ll}/u.test(next)) {
      if (core !== 'Me' || at > 0) return put(beforeName[core]);
    }
    if (/^n[°º]\d/.test(low)) return put(`numéro ${core.slice(2)}`);
    if (/^#\d/.test(core)) return put(`numéro ${core.slice(1)}`);
    if (/^§\d/.test(core)) return put(`paragraphe ${core.slice(1)}`);
    if (/\S@\S/.test(core)) return put(core.replace('@', ' arobase ').replace(/\.(?=\p{L})/gu, ' point '));

    const count = /^([IVXLC]+)(er|re|e)?(\.?)$/.exec(core);
    // "Le" and "Ce" are words, and "Ve" is a fifth.
    if (count && !/^[LC]e$/.test(core)) {
      const [, letters, ending, dot] = count;
      if (letters === 'I' && ending) return put(ending === 'er' ? 'premier' : 'première', dot || mark(tail));
      const number = romanNumber(letters, !!ending || counted.test(before.replace(/[^\p{L}]/gu, '')));
      if (number !== null)
        return put(ending ? `${number}e` : number === 1 ? 'un' : String(number), dot || mark(tail));
    }
    return plain;
  });
}
