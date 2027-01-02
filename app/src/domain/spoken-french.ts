/**
 * What people say for things that are written short in French. Pokka reads French numbers, money and units by
 * itself, so this only has what it got wrong. Each word stays by itself, as in `spoken.ts`.
 */

import { isLoud } from './capitals';
import { isCommonFrench } from './language';
import { romanNumber } from './roman';

/** Said like this wherever they stand, with the word before them when it is part of the same thing. */
const short: Record<string, string> = {
  'c.-à-d.': "c'est-à-dire",
  'cf.': 'voir',
  'tél.': 'téléphone',
  '§': 'paragraphe',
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
  svp: "s'il vous plaît",
  stp: "s'il te plaît",
  rdv: 'rendez-vous',
  'adj.': 'adjectif',
  'adv.': 'adverbe',
  'max.': 'maximum',
  'min.': 'minimum',
  '2nd': 'second',
  '2nde': 'seconde',
  '2nds': 'seconds',
  '2ndes': 'secondes',
};
const kinds: Record<string, string> = {
  m: 'masculin',
  f: 'féminin',
  pl: 'pluriel',
  sg: 'singulier',
  inv: 'invariable',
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
  'th.': 'thermostat',
  'éd.': 'édition',
  'tabl.': 'tableau',
};
/** After a number. */
const units: Record<string, string> = {
  Ko: 'kilooctets',
  Mo: 'mégaoctets',
  Go: 'gigaoctets',
  To: 'téraoctets',
  min: 'minutes',
  s: 'secondes',
  's.': 'secondes',
  'km/s': 'kilomètres par seconde',
  'm/s': 'mètres par seconde',
  '€/kg': 'euros le kilo',
  '€/h': "euros de l'heure",
  '€/mois': 'euros par mois',
  '€/an': 'euros par an',
  '€/jour': 'euros par jour',
  '€/m^2': 'euros le mètre carré',
  'min.': 'minutes',
  'm^2': 'mètres carrés',
  'km^2': 'kilomètres carrés',
  'cm^2': 'centimètres carrés',
  km2: 'kilomètres carrés',
  m2: 'mètres carrés',
  m3: 'mètres cubes',
  'm3/s': 'mètres cubes par seconde',
  'm^3/s': 'mètres cubes par seconde',
  'hab./km^2': 'habitants par kilomètre carré',
  'hab./km2': 'habitants par kilomètre carré',
  'mm/an': 'millimètres par an',
  'm^3': 'mètres cubes',
  'cm^3': 'centimètres cubes',
};
const days: Record<string, string> = {
  'lun.': 'lundi',
  'mar.': 'mardi',
  'mer.': 'mercredi',
  'jeu.': 'jeudi',
  'ven.': 'vendredi',
  'sam.': 'samedi',
  'dim.': 'dimanche',
};
const beforeName: Record<string, string> = {
  'MM.': 'Messieurs',
  Bd: 'boulevard',
  'Bd.': 'boulevard',
  bd: 'boulevard',
  'Av.': 'avenue',
  'av.': 'avenue',
  'pl.': 'place',
  'Pl.': 'place',
  Dr: 'Docteur',
  'Dr.': 'Docteur',
  Pr: 'Professeur',
  Me: 'Maître',
  St: 'Saint',
  Ste: 'Sainte',
  Gal: 'Général',
  Cdt: 'Commandant',
  Cne: 'Capitaine',
};

const keys: Record<string, string> = {
  Ctrl: 'contrôle',
  Maj: 'majuscule',
  Cmd: 'commande',
  Suppr: 'supprimer',
  Échap: 'échappement',
};

const counted =
  /^(?:chapitre|tome|partie|acte|scène|livre|volume|guerre|article|annexe|section|titre|phase|type|niveau|henri|louis|charles|françois|napoléon|philippe|jean|paul|pie|benoît|élisabeth|guillaume|georges|édouard|richard|jacques|alexandre|nicolas|pierre|léopold|albert|catherine)$/i;

const around = /^([("“‘'[«]*)(.*?)([)"”’'\],;:!?…»]*)$/su;
const mark = (tail: string) => /[.!?…]/.exec(tail)?.[0] ?? /[,;:]/.exec(tail)?.[0] ?? (tail ? ',' : '');

const isShort = (core: string) =>
  [short, beforeNumber, units, days].some(
    (list) => Object.hasOwn(list, core) || Object.hasOwn(list, core.toLowerCase()),
  ) || /^(?:ex|etc|\p{Lu})\.$/iu.test(core);

const spelled =
  /^(?:RATP|URSS|EURL|SARL|INED|ANPE|UMTS|CAF|HTML|USB|ADSL|IBAN|TGV|BTP|ISBN|IRM|HLM|BAC|CAPES|INSEE|UNESCO|OTAN|SMIC|SIDA|USA|UEFA|FIFA|NASA|ASAP)$/;
/** A title in capitals. The short words in it, such as "DANS", were spelled out. */
function quieter(word: string): string {
  const core = word.replace(/[^\p{L}'’-]/gu, '');
  if (
    /\p{L}\.\p{L}/u.test(word) ||
    core !== core.toUpperCase() ||
    spelled.test(core.replace(/^.{1,2}['’]/, ''))
  )
    return word;
  const small = core.toLowerCase();
  const isWord =
    isCommonFrench(small) ||
    /^(?:en|par|se|si|ni|on|or|son|a|y|fin|mer|roi|vie|jeu|eau|sel)$/.test(small) ||
    /^(?:qu|[cdjlmnst])['’]\p{L}{2,}/u.test(small) ||
    (small.length > 3 && /[aeiouyàâéèêëîïôöùûüœ]/.test(small) && !/^[IVXLCM]+E?$/.test(core));
  return isWord ? word.toLowerCase() : word;
}

/** What is said for each of these words. There are always as many as came in. */
export function sayFrench(written: string[]): string[] {
  const words = isLoud(written.join(' ')) ? written.map(quieter) : written;
  return words.map((word, at) => {
    if (!word) return word;
    // "étudiant(e)s" and "étudiant·e·s" are said as if nothing was added.
    const plain = word.replace(
      /(?<=\p{L})(?:\((?:e|s|es|ne|le)\)|[·•](?:e|ne|le|rice|euse)(?:[·•](?=s))?)/gu,
      '',
    );
    const isLast = at === words.length - 1;
    const parts = around.exec(plain)!;
    const [, lead] = parts;
    let [, , core, tail] = parts;
    // The end of the sentence, and not of something short.
    if (isLast && /[^.]\.$/.test(core) && !isShort(core)) [core, tail] = [core.slice(0, -1), `.${tail}`];
    const next = words[at + 1] ?? '';
    const before = words[at - 1] ?? '';
    const put = (text: string, after = mark(tail)) => `${/[([]/.test(lead) ? '(' : ''}${text}${after}`;
    const low = core.toLowerCase();

    if (Object.hasOwn(beforeName, core) && /^\p{Lu}\p{Ll}/u.test(next)) {
      if (core !== 'Me' || at > 0) return put(beforeName[core]);
    }
    if (/^l['’]av\.$/.test(core) && /^\p{Lu}/u.test(next)) return put("l'avenue");
    if (low === 'p.' && /^ex\.?[,;:)]*$/i.test(next)) return put('par');
    // In a list of words: "le chien (m.)" and "maison, n. f.".
    const kind =
      /^\((?:n\.)?(m|f|pl|sg|inv)\.?\)/.exec(word)?.[1] ??
      (/^n\.$/.test(before) ? /^(m|f|pl)\./.exec(word)?.[1] : null);
    if (kind) return put(kinds[kind], ',');
    if (low === 'n.' && /^(?:m|f|pl)\./.test(next)) return put('nom');
    const saint = /^(Ste?)-(\p{Lu}.*)$/u.exec(core);
    if (saint) return put(`${beforeName[saint[1]]} ${saint[2]}`);
    if (low === 'ex.' && (tail.startsWith(':') || !next)) return put('exemple');
    if (/^ex\.?$/.test(low) && /^\(?p\.$/i.test(before)) return put('exemple');
    if (Object.hasOwn(days, core)) return put(days[core], mark(tail) || (isLast ? '.' : ''));
    if (Object.hasOwn(units, core) && /^\d[\d,.]*$/.test(before))
      return put(units[core], mark(tail) || (isLast ? '.' : ''));
    const attached = /^(\d[\d,]*)([KMGT]o|[ck]?m\^[23])$/.exec(core);
    if (attached) return put(`${attached[1]} ${units[attached[2]]}`);
    if (low === 'av.' && !/^J\.-C/i.test(next)) return word;
    if (Object.hasOwn(short, low) && core !== 'STP')
      return put(short[low], mark(tail) || (isLast ? '.' : ''));
    if (Object.hasOwn(beforeNumber, low) && /^\d/.test(next)) return put(beforeNumber[low]);
    if (/^n[°º]\d/.test(low)) return put(`numéro ${core.slice(2)}`);
    if (core === '3/4') return put('trois quarts');
    if (core === '1' && /^c\.$/i.test(next) && words[at + 2] === 'à') return put('une');
    if (/^[A-Z]:\\/.test(core) || /^\/(?:[\w.-]+\/)+/.test(core))
      return put(core.replace(':', '').split(/[\\/]/).filter(Boolean).join(', '));
    // A spoon, as in "2 c. à soupe".
    if (low === 'c.' && next === 'à') return put('cuillères', '');
    if (/^(?:Ctrl|Maj|Alt|Cmd)(?:\+[\p{L}\d]+)+$/u.test(core))
      return put(
        core
          .split('+')
          .map((key) => keys[key] ?? key)
          .join(' '),
      );
    const height = /^(\d)m(\d\d)$/.exec(core);
    if (height) return put(`${height[1] === '1' ? 'un' : height[1]} mètre ${height[2]}`);
    const area = /^(\p{L}+)\/([ck]?m)\^([23])$/u.exec(core);
    if (area) {
      const meter = { m: 'mètre', cm: 'centimètre', km: 'kilomètre' }[area[2]];
      return put(
        `${area[1] === 'g' ? 'grammes' : area[1] === 'kg' ? 'kilos' : area[1]} par ${meter} ${area[3] === '2' ? 'carré' : 'cube'}`,
      );
    }
    if (/^(?:et\/ou|ou\/et)$/i.test(core)) return put('et ou');
    if (/^[−–]\d/.test(core)) return put(`moins ${core.slice(1)}`);
    if (/^~\d/.test(core)) return put(`environ ${core.slice(1)}`);
    if (core === '24h/24') return put('24 heures sur 24');
    if (core === '7j/7') return put('7 jours sur 7');
    // A mark at school. A smaller number below is a part, and the voice says that by itself.
    if (/^\d+(?:,\d+)?\/(?:10|20|100)$/.test(core)) return put(core.replace('/', ' sur '));
    if (/^\d\d?:\d\d$/.test(core)) return put(core.replace(':', 'h'));
    if (/^\d+½$/.test(core)) return put(core.replace('½', ' et demi'));
    if (/^\d+[-–]\d+$/.test(core) && /^p(?:p?\.|ages?)$/i.test(before))
      return put(core.replace(/[-–]/, ' à '));
    if (/^#\d/.test(core)) return put(`numéro ${core.slice(1)}`);
    if (/^§\d/.test(core)) return put(`paragraphe ${core.slice(1)}`);
    if (/\S@\S/.test(core)) return put(core.replace('@', ' arobase ').replace(/\.(?=\p{L})/gu, ' point '));

    // A file or a site, as in "notes.txt".
    if (/^[\p{L}\d][\p{L}\d_-]+(?:\.[\p{Ll}\d][\p{Ll}\d_-]+)+$/u.test(core) && /\p{L}/u.test(core))
      return put(core.replace(/\.html?$/i, '.H T M L').replaceAll('.', ' point '));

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
