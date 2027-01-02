/**
 * Puts the plain meaning of a French word in the form that the word has: "rêves" is "dreams" and not "dream", and
 * "parlera" is "will speak". Only endings that are clear count. Anything else keeps the plain meaning.
 */

import { bareWord, type Entry } from './dictionary';

/** Verbs that go their own way: the base, what was done, and with he or she when that isn't just an s. */
const table = `
be been is|have had has|do done|go gone|come come|see seen|take taken|give given|get gotten|make made|say said|know known|find found
think thought|tell told|become become|leave left|feel felt|put put|bring brought|begin begun|keep kept|hold held|write written
stand stood|hear heard|let let|mean meant|set set|meet met|run run|pay paid|sit sat|speak spoken|lie lain|lead led|read read
grow grown|lose lost|fall fallen|send sent|build built|understand understood|draw drawn|break broken|spend spent|cut cut|rise risen
drive driven|buy bought|wear worn|choose chosen|seek sought|throw thrown|catch caught|deal dealt|win won|forget forgotten|sleep slept
eat eaten|drink drunk|sell sold|fight fought|teach taught|sing sung|fly flown|steal stolen|hide hidden|shut shut|hit hit|hurt hurt
cost cost|ride ridden|wake woken|shake shaken|swim swum|ring rung|sink sunk|bite bitten|blow blown|burst burst|dig dug|feed fed
forbid forbidden|forgive forgiven|freeze frozen|hang hung|lay laid|lend lent|light lit|shine shone|shoot shot|show shown|slide slid
spread spread|stick stuck|strike struck|swear sworn|sweep swept|tear torn|weave woven|weep wept|bend bent|bind bound|flee fled
overcome overcome|undergo undergone|undo undone|withdraw withdrawn|split split|cast cast|quit quit|beat beaten|bear borne|sew sewn
`;
const irregular = new Map(
  table
    .trim()
    .split(/[|\n]/)
    .map((one) => {
      const [base, done, third] = one.split(' ');
      return [base, { done, third }] as const;
    }),
);
/** What was done, where that isn't the same as after "have": "I ate", and "I have eaten". */
const ownPast = new Map(
  `be was|do did|go went|come came|see saw|take took|give gave|know knew|become became|begin began|write wrote|run ran|speak spoke
lie lay|grow grew|fall fell|draw drew|break broke|rise rose|drive drove|wear wore|choose chose|throw threw|forget forgot|eat ate
drink drank|sing sang|fly flew|steal stole|hide hid|ride rode|wake woke|shake shook|swim swam|ring rang|sink sank|bite bit
blow blew|forbid forbade|forgive forgave|freeze froze|show showed|swear swore|tear tore|weave wove|overcome overcame
undergo underwent|undo undid|withdraw withdrew|beat beat|bear bore|sew sewed|get got`
    .split(/[|\n]/)
    .map((one) => one.split(' ') as [string, string]),
);
/** "Ate" */
export const beforeNow = (word: string) => ownPast.get(word) ?? done(word);
/** These have no forms that help anyone. */
const fixed = new Set('can must should would could may might will there it not'.split(' '));
const people: Record<string, string> = {
  man: 'men',
  woman: 'women',
  child: 'children',
  person: 'people',
  foot: 'feet',
  tooth: 'teeth',
  mouse: 'mice',
  goose: 'geese',
};
/** They look the same for one and for more, or already are more. */
const noPlural = new Set(
  'people sheep fish deer news money hair work advice furniture luggage information police clothes trousers pants glasses scissors series species means rice bread music weather homework knowledge'.split(
    ' ',
  ),
);

const withS = (word: string) =>
  /(?:s|x|z|ch|sh)$/.test(word)
    ? `${word}es`
    : /[^aeiou]y$/.test(word)
      ? `${word.slice(0, -1)}ies`
      : /[^aeiou]o$/.test(word)
        ? `${word}es`
        : `${word}s`;
function plural(word: string): string {
  if (noPlural.has(word) || /^(?:after|so|out|off|up|down|in|one)$/.test(word) || /(?:s|ics)$/.test(word))
    return /ss$/.test(word) ? `${word}es` : word;
  const own = Object.entries(people).find(([one]) => word === one || word.endsWith(one));
  if (own) return word.slice(0, -own[0].length) + own[1];
  if (/^(?:li|kni|wi)fe$/.test(word)) return word.replace(/fe$/, 'ves');
  if (/^(?:lea|hal|shel|wol|thie|sel|cal|loa)f$/.test(word)) return word.replace(/f$/, 'ves');
  return /^(?:piano|photo|video|radio|zoo|studio|kilo)$/.test(word) ? `${word}s` : withS(word);
}
/** "Stop" has its last letter twice in "stopped". In a longer word it only has in these. */
const isDoubled = (word: string) =>
  /^[^aeiou]*[aeiou][bdgklmnprt]$/.test(word) ||
  /^(?:admit|permit|commit|omit|submit|refer|prefer|occur|regret|forget|begin|upset|control|equip|transfer)$/.test(
    word,
  );
/** "Eaten" */
export const done = (word: string) =>
  irregular.get(word)?.done ??
  (/e$/.test(word)
    ? `${word}d`
    : /[^aeiou]y$/.test(word)
      ? `${word.slice(0, -1)}ied`
      : `${word}${isDoubled(word) ? word.at(-1) : ''}ed`);
/** "Eating" */
export const doing = (word: string) =>
  /^(?:lie|die|tie)$/.test(word)
    ? word.replace(/ie$/, 'ying')
    : /[^eoy]e$/.test(word) && word !== 'be'
      ? `${word.slice(0, -1)}ing`
      : `${word}${isDoubled(word) ? word.at(-1) : ''}ing`;
/** "Eats" */
export const third = (word: string) => irregular.get(word)?.third ?? withS(word);

/** After these it is what was done: "il a écrit". */
const helpers =
  /(?:^|[^\p{L}])(?:ai|as|a|avons|avez|ont|avais|avait|avaient|suis|es|est|sommes|êtes|sont|étais|était|étaient|être|avoir)(?: (?:pas|plus|jamais|déjà|bien|toujours|été|tout))? $/iu;
export const isAfterHelper = (text: string, from: number): boolean => helpers.test(text.slice(0, from));
const few = new Set("je j' tu nous vous ils elles".split(' '));
/** Small words between who does it and the verb. */
const between = new Set("ne n' se s' me m' te t' le la les l' lui leur y en nous vous".split(' '));

/** Who does it, as far as the word before the verb tells: one, or something else. */
function isOne(text: string, from: number): boolean {
  const words = [...text.slice(0, from).matchAll(/\p{L}+['’]?|[.!?:;,«»"]/gu)].map(([word]) =>
    bareWord(word),
  );
  while (words.length > 1 && between.has(words.at(-1)!) && !/^[.!?:;,«»"]$/.test(words.at(-2)!)) words.pop();
  const last = words.at(-1);
  // At the start of a sentence it is an order.
  return !!last && /\p{L}/u.test(last) && !few.has(last) && !/^(?:et|ou|mais|donc)$/.test(last);
}

/** The last sounds of the base that stay in all its forms: "parl" of "parler", "fini" of "finir". */
const stemOf = (base: string) => base.replace(/(?:er|r|re)$/, '');

function verbForm(word: string, base: string, text: string, from: number): ((verb: string) => string) | null {
  if (isAfterHelper(text, from) && !/(?:er|re|ir|ant)$/.test(word)) return done;
  const stem = stemOf(base);
  const future = base.replace(/e$/, '');
  const end = word.startsWith(future) ? word.slice(future.length) : null;
  if (end !== null && /^(?:ai|as|a|ons|ez|ont)$/.test(end)) return (verb) => `will ${verb}`;
  if (end !== null && /^(?:ais|ait|ions|iez|aient)$/.test(end)) return (verb) => `would ${verb}`;
  // "Viendra" and "verra" have a stem of their own. "Montra" only looks like it.
  const own = /r$/.test(stem) ? null : /r(?:(ai|as|a|ons|ez|ont)|ais|ait|ions|iez|aient)$/.exec(word);
  if (own) return (verb) => `${own[1] ? 'will' : 'would'} ${verb}`;
  if (/ant$/.test(word)) return doing;
  if (/(?:ais|ait)$/.test(word)) return (verb) => `was ${doing(verb)}`;
  if (/aient$/.test(word)) return (verb) => `were ${doing(verb)}`;
  if (/er$/.test(base) && /(?:é|ée|és|ées)$/.test(word)) return done;
  if (/er$/.test(base) && word === `${stem}a`) return null;
  if (/[^e]nt$|(?:ons|ez)$/.test(word) || (/ent$/.test(word) && !/[tmsi]ent$/.test(word))) return null;
  const isPresent = /er$|[fv]rir$/.test(base)
    ? /e$/.test(word)
    : /(?:t|d)$/.test(word) && (/aît$/.test(word) || !/[îû]t$|erts?$/.test(word));
  if (isPresent) return isOne(text, from) ? third : null;
  // "Fini", "vendu", "mis" and "ouvert": what was done. "Finis" can be "I finish" too.
  return /(?:u|ue|us|ues|i|ie|ies|ise|ises|ites?|erte?s?)$/.test(word) ? done : null;
}

/** A meaning from the dictionary in the form of this word. */
export function inForm(
  meaning: string,
  { base, kind }: Entry,
  word: string,
  text: string,
  from: number,
): string {
  const bare = bareWord(word);
  const [, first, rest] = /^(\p{L}+)(.*)$/u.exec(meaning) ?? [];
  if (!first || bare === base) return meaning;
  if (kind === 'n') {
    if (!/(?:s|x)$/.test(bare) || /(?:s|x|z)$/.test(base)) return meaning;
    // The last word of it is what there are more of: "traffic light". In "glass of water" it is the first.
    const [, before, last, after] =
      /^((?:\p{L}+[ -])*?)(\p{L}+)((?: (?:of|for|in|with) .*)?)$/u.exec(meaning) ?? [];
    return last ? `${before}${plural(last)}${after}` : meaning;
  }
  if (kind !== 'v' || fixed.has(first)) return meaning;
  const form = verbForm(bare, base, text, from);
  return form ? `${form(first)}${rest}` : meaning;
}
