/**
 * All forms of a French verb by tense, made by rule. Most verbs follow their ending, and the table below has the ones
 * that go their own way. `tests/verbs.test.ts` compares them with the forms in the dictionary.
 */

import { bareWord, shortMeaning, type Dictionary } from './dictionary';
import { beforeNow, doing, done, third } from './english-forms';

/**
 * How a verb goes its own way, by the end of its name: now with je, tu, il, nous, vous and ils, what was done, the stem
 * of "in novels", the stem of what will be, and then for a few the stems after "que" and what goes on meanwhile.
 * A dash is what follows from the rest. With one form for now, the verb only goes with "il".
 */
const table = `
être: suis es est sommes êtes sont / été / fu / ser
avoir: ai as a avons avez ont / eu / eu / aur
aller: vais vas va allons allez vont / allé / - / ir / aill all
envoyer: envoie envoies envoie envoyons envoyez envoient / envoyé / - / enverr
faire: fais fais fait faisons faites font / fait / fi / fer / fass fass
pouvoir: peux peux peut pouvons pouvez peuvent / pu / pu / pourr / puiss puiss
vouloir: veux veux veut voulons voulez veulent / voulu / voulu / voudr / veuill voul
savoir: sais sais sait savons savez savent / su / su / saur / sach sach / sachant
devoir: dois dois doit devons devez doivent / dû / du / devr
valoir: vaux vaux vaut valons valez valent / valu / valu / vaudr / vaill val
prévaloir: prévaux prévaux prévaut prévalons prévalez prévalent / prévalu / prévalu / prévaudr
falloir: faut / fallu / fallu / faudr / faill
pleuvoir: pleut / plu / plu / pleuvr
voir: vois vois voit voyons voyez voient / vu / vi / verr
prévoir: prévois prévois prévoit prévoyons prévoyez prévoient / prévu / prévi / prévoir
pourvoir: pourvois pourvois pourvoit pourvoyons pourvoyez pourvoient / pourvu / pourvu / pourvoir
cevoir: çois çois çoit cevons cevez çoivent / çu / çu / cevr
mouvoir: meus meus meut mouvons mouvez meuvent / mu / mu / mouvr
asseoir: assieds assieds assied asseyons asseyez asseyent / assis / assi / assiér
tenir: tiens tiens tient tenons tenez tiennent / tenu / tin / tiendr
venir: viens viens vient venons venez viennent / venu / vin / viendr
mourir: meurs meurs meurt mourons mourez meurent / mort / mouru / mourr
courir: cours cours court courons courez courent / couru / couru / courr
quérir: quiers quiers quiert quérons quérez quièrent / quis / qui / querr
partir: pars pars part partons partez partent / parti / parti / -
sortir: sors sors sort sortons sortez sortent / sorti / sorti / -
sentir: sens sens sent sentons sentez sentent / senti / senti / -
mentir: mens mens ment mentons mentez mentent / menti / menti / -
repentir: repens repens repent repentons repentez repentent / repenti / repenti / -
dormir: dors dors dort dormons dormez dorment / dormi / dormi / -
servir: sers sers sert servons servez servent / servi / servi / -
ouvrir: ouvre ouvres ouvre ouvrons ouvrez ouvrent / ouvert / ouvri / -
ffrir: ffre ffres ffre ffrons ffrez ffrent / ffert / ffri / -
cueillir: cueille cueilles cueille cueillons cueillez cueillent / cueilli / cueilli / cueiller
assaillir: assaille assailles assaille assaillons assaillez assaillent / assailli / assailli / -
défaillir: défaille défailles défaille défaillons défaillez défaillent / défailli / défailli / -
bouillir: bous bous bout bouillons bouillez bouillent / bouilli / bouilli / -
vêtir: vêts vêts vêt vêtons vêtez vêtent / vêtu / vêti / -
fuir: fuis fuis fuit fuyons fuyez fuient / fui / fui / -
haïr: hais hais hait haïssons haïssez haïssent / haï / haï / -
prendre: prends prends prend prenons prenez prennent / pris / pri / -
mettre: mets mets met mettons mettez mettent / mis / mi / -
battre: bats bats bat battons battez battent / battu / batti / -
rompre: romps romps rompt rompons rompez rompent / rompu / rompi / -
vaincre: vaincs vaincs vainc vainquons vainquez vainquent / vaincu / vainqui / -
suivre: suis suis suit suivons suivez suivent / suivi / suivi / -
vivre: vis vis vit vivons vivez vivent / vécu / vécu / -
foutre: fous fous fout foutons foutez foutent / foutu / fouti / -
dire: dis dis dit disons dites disent / dit / di / -
contredire: contredis contredis contredit contredisons contredisez contredisent / contredit / contredi / -
interdire: interdis interdis interdit interdisons interdisez interdisent / interdit / interdi / -
prédire: prédis prédis prédit prédisons prédisez prédisent / prédit / prédi / -
dédire: dédis dédis dédit dédisons dédisez dédisent / dédit / dédi / -
maudire: maudis maudis maudit maudissons maudissez maudissent / maudit / maudi / -
lire: lis lis lit lisons lisez lisent / lu / lu / -
crire: cris cris crit crivons crivez crivent / crit / crivi / -
rire: ris ris rit rions riez rient / ri / ri / -
suffire: suffis suffis suffit suffisons suffisez suffisent / suffi / suffi / -
confire: confis confis confit confisons confisez confisent / confit / confi / -
circoncire: circoncis circoncis circoncit circoncisons circoncisez circoncisent / circoncis / circonci / -
boire: bois bois boit buvons buvez boivent / bu / bu / -
croire: crois crois croit croyons croyez croient / cru / cru / -
aître: ais ais aît aissons aissez aissent / u / u / -
aitre: ais ais ait aissons aissez aissent / u / u / -
connaître: connais connais connaît connaissons connaissez connaissent / connu / connu / -
naître: nais nais naît naissons naissez naissent / né / naqui / -
naitre: nais nais nait naissons naissez naissent / né / naqui / -
croître: croîs croîs croît croissons croissez croissent / crû / crû / -
accroître: accrois accrois accroît accroissons accroissez accroissent / accru / accru / -
décroître: décrois décrois décroît décroissons décroissez décroissent / décru / décru / -
plaire: plais plais plaît plaisons plaisez plaisent / plu / plu / -
taire: tais tais tait taisons taisez taisent / tu / tu / -
uire: uis uis uit uisons uisez uisent / uit / uisi / -
nuire: nuis nuis nuit nuisons nuisez nuisent / nui / nuisi / -
luire: luis luis luit luisons luisez luisent / lui / luisi / -
aindre: ains ains aint aignons aignez aignent / aint / aigni / -
eindre: eins eins eint eignons eignez eignent / eint / eigni / -
oindre: oins oins oint oignons oignez oignent / oint / oigni / -
coudre: couds couds coud cousons cousez cousent / cousu / cousi / -
moudre: mouds mouds moud moulons moulez moulent / moulu / moulu / -
résoudre: résous résous résout résolvons résolvez résolvent / résolu / résolu / -
clure: clus clus clut cluons cluez cluent / clu / clu / -
inclure: inclus inclus inclut incluons incluez incluent / inclus / inclu / -
`;

type Own = {
  now: string[];
  done: string;
  /** Null for one that follows from its ending. */
  novel: string | null;
  will: string | null;
  that: [string, string] | null;
  meanwhile: string | null;
};
const own = new Map<string, Own>(
  table
    .trim()
    .split('\n')
    .map((line) => {
      const [name, rest] = line.split(': ');
      const [now, done, novel, will, that, meanwhile] = rest.split(' / ');
      const orNull = (text?: string) => (text && text !== '-' ? text : null);
      const [one = '', more = one] = that?.split(' ') ?? [];
      return [
        name,
        {
          now: now.split(' '),
          done,
          novel: orNull(novel),
          will: orNull(will),
          that: that ? [one, more] : null,
          meanwhile: orNull(meanwhile),
        },
      ];
    }),
);
/** They end like one of the above, and go like "finir". */
const likeFinir =
  /^(?:répartir|impartir|assortir|retentir|asservir|assujettir|nantir|garantir|ralentir|anéantir|pressortir)$/;
/** Nobody uses more than a form or two of these, or books don't agree on them. */
const odd =
  /^(?:(?:en|é)?clore|frire|(?:abs|dis|ex|sous|re|at)?traire|braire|(?:ab|dis|re)soudre|sourdre|bruire|(?:re)?pa[îi]tre|gésir|(?:sur)?seoir|(?:dé|é)?choir|ravoir|apparoir|assoir|courre|ensuivre|saillir|quérir)$/;

/** The end of its name that says how it goes, and what stands before that. */
function ownWay(verb: string): { before: string; way: Own } | null {
  if (likeFinir.test(verb)) return null;
  for (let at = 0; at < verb.length - 2; at++) {
    const way = own.get(verb.slice(at));
    // "Installer" has nothing to do with "aller".
    if (way && (at === 0 || !/^(?:aller|avoir|être)$/.test(verb.slice(at))))
      return { before: verb.slice(0, at), way };
  }
  return null;
}

/** "Appelle" has its letter twice, and "achète" an accent. Most on -eler and -eter are like the first. */
const withAccent =
  /^(?:r?acheter|(?:dé|con|décon|re|sur)?geler|(?:dé|re)?celer|(?:re)?modeler|peler|ciseler|démanteler|écarteler|marteler|haleter|crocheter|fureter|harceler|dépuceler)$/;

/** "Préférer", which has "préfère" and keeps its é in "préférera". */
const isGrave = /é(?:[bcdfghjklmnpqrstvwxzç]+|gu|qu)er$/;
/** The stem where the end isn't heard: "mang", "préfèr", "achèt", "appell" and "pai". */
function quietStem(verb: string): string {
  const stem = verb.slice(0, -2);
  if (/[aou]yer$/.test(verb)) return stem.replace(/y$/, 'i');
  if (/e[lt]er$/.test(verb)) return withAccent.test(verb) ? grave(stem) : stem + stem.at(-1);
  if (/e(?:[bcdghkmnprsv]|vr)er$/.test(verb)) return grave(stem);
  return isGrave.test(verb) ? grave(stem) : stem;
}
const grave = (stem: string) => stem.replace(/[eé]([^eé]*)$/, 'è$1');
/** "Nous mangeons" and "nous commençons" keep their sound. */
const before = (stem: string) => stem.replace(/g$/, 'ge').replace(/c$/, 'ç');

export const people = ['je', 'tu', 'il', 'nous', 'vous', 'ils'] as const;
type Six = string[];
type Forms = {
  now: Six;
  was: Six;
  novel: Six;
  will: Six;
  would: Six;
  that: Six;
  /** With tu, nous and vous. Empty for one that can't be asked of anyone. */
  order: string[];
  done: string;
  meanwhile: string;
};

const endings = {
  was: ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'],
  will: ['ai', 'as', 'a', 'ons', 'ez', 'ont'],
  that: ['e', 'es', 'e', 'ions', 'iez', 'ent'],
};
const hat: Record<string, string> = { a: 'â', i: 'î', u: 'û', ï: 'ï', û: 'û' };
/** "Fini" makes finis, finis, finit, finîmes, finîtes, finirent, and "tin" makes tînmes. */
function inNovels(stem: string): Six {
  const tall = stem.replace(/[aiuïû](?=n?$)/, (one) => hat[one]);
  return ['s', 's', 't'].map((end) => stem + end).concat(`${tall}mes`, `${tall}tes`, `${stem}rent`);
}

/** All forms of a verb by itself, or null for one that isn't sure. */
export function formsOf(verb: string): Forms | null {
  if (odd.test(verb)) return null;
  const found = ownWay(verb);
  let now: Six;
  let was: string;
  let parts: { novel: string; will: string; done: string; that?: [string, string]; meanwhile?: string };
  const plainWill = verb.replace(/e$/, '');
  if (found) {
    const { before: start, way } = found;
    const all = (text: string) => start + text;
    now = way.now.map(all);
    was = now.length > 1 ? now[3].replace(/ons$/, '') : all(verb.endsWith('falloir') ? 'fall' : 'pleuv');
    parts = {
      novel: way.novel ? all(way.novel) : '',
      will: way.will ? all(way.will) : plainWill,
      done: all(way.done),
      that: way.that?.map(all) as [string, string] | undefined,
      meanwhile: way.meanwhile ? all(way.meanwhile) : undefined,
    };
    // Only "mouvoir" itself and "croître" have the roof.
    if (verb === 'mouvoir') parts.done = 'mû';
  } else if (/[^o]er$/.test(verb)) {
    const [loud, quiet] = [verb.slice(0, -2), quietStem(verb)];
    was = before(loud);
    now = ['e', 'es', 'e'].map((end) => quiet + end).concat(`${was}ons`, `${loud}ez`, `${quiet}ent`);
    const isAcute = isGrave.test(verb);
    parts = { novel: '', will: quiet === loud || isAcute ? verb : `${quiet}er`, done: `${loud}é` };
  } else if (/ir$/.test(verb) && !/oir$/.test(verb)) {
    const stem = verb.slice(0, -1);
    now = ['s', 's', 't', 'ssons', 'ssez', 'ssent'].map((end) => stem + end);
    was = `${stem}ss`;
    parts = { novel: stem, will: verb, done: stem };
    if (verb === 'bénir') parts.done = 'béni';
  } else if (/[dp]re$/.test(verb)) {
    const stem = verb.slice(0, -2);
    now = ['s', 's', '', 'ons', 'ez', 'ent'].map((end) => stem + end);
    was = stem;
    parts = { novel: `${stem}i`, will: plainWill, done: `${stem}u` };
  } else return null;

  const isOnly = now.length === 1;
  // "Nous mangions" needs no e, because the i keeps the sound.
  const loud = /er$/.test(verb) ? verb.slice(0, -2) : was;
  const six = (stem: string, ends: string[]) => ends.map((end) => stem + end);
  const wasForms =
    verb === 'être'
      ? six('ét', endings.was)
      : endings.was.map((end) => (end.startsWith('i') ? loud : was) + end);
  const quiet = isOnly ? was : now[5].replace(/(?:ent|ont)$/, '');
  const [one, more] = parts.that ?? [quiet, loud];
  const isHave = verb === 'avoir';
  const that =
    verb === 'être'
      ? ['sois', 'sois', 'soit', 'soyons', 'soyez', 'soient']
      : isHave
        ? ['aie', 'aies', 'ait', 'ayons', 'ayez', 'aient']
        : endings.that.map((end) => (end.startsWith('i') ? more : one) + end);
  const novel =
    parts.novel !== ''
      ? inNovels(parts.novel)
      : [`${was}ai`, `${was}as`, `${was}a`, `${was}âmes`, `${was}âtes`, `${loud}èrent`];
  const isPower = verb === 'pouvoir' || verb === 'devoir';
  const order = ['être', 'avoir', 'savoir', 'vouloir'].includes(verb)
    ? verb === 'vouloir'
      ? ['veuille', 'veuillons', 'veuillez']
      : verb === 'savoir'
        ? ['sache', 'sachons', 'sachez']
        : [that[0], that[3], that[4]]
    : isOnly || isPower
      ? []
      : [now[1].replace(/(?<=e|^va)s$/, ''), now[3], now[4]];
  return {
    now,
    was: wasForms,
    novel,
    will: six(parts.will, endings.will),
    would: six(parts.will, endings.was),
    that,
    order,
    done: parts.done,
    meanwhile:
      parts.meanwhile ?? (verb === 'être' ? 'étant' : isHave ? 'ayant' : isOnly ? `${was}ant` : `${was}ant`),
  };
}

// ---- The table as it is shown

const withEtre =
  /^(?:aller|venir|(?:de|re|inter|par|sur|prov|ad|redev)(?:venir|enir)|arriver|partir|repartir|sortir|ressortir|entrer|rentrer|monter|remonter|descendre|redescendre|rester|tomber|retomber|naître|naitre|renaître|mourir|décéder|retourner)$/;
/** These take "avoir" when something is moved: "j’ai monté la valise". */
const both = /^(?:sortir|ressortir|rentrer|monter|remonter|descendre|redescendre|retourner)$/;
/** An h that keeps "je" whole: "je hurle", but "j’habite". */
const loudH =
  /^h(?:a(?!bi(?:l|t)|lluc|rmoni)|eurt|é(?!si|ri(?:t|er)|berg|las)|iss|iérarch|o(?!spit|no|rri|mog|mol)|u(?!mi|mani|il)|ur)/;
/** Only the weather and the like do it. */
const onlyIl = /^(?:falloir|pleuvoir|neiger|grêler|s'agir|advenir)$/;

export type VerbRow = {
  /** What is said before the form, with its space: "je ", "j’" or "que tu ". */
  who: string;
  form: string;
  english: string | null;
};
export type Tense = {
  id: string;
  /** What it says, and then its name in a grammar. */
  name: string;
  french: string;
  /** When it is used. */
  use: string;
  rows: VerbRow[];
  note?: string | null;
};
export type Verb = { verb: string; meaning: string | null; tenses: Tense[] };

const startsSoft = (word: string) => /^[aâeéèêiîoôuûyh]/.test(word) && !loudH.test(word);
/** "Je", or "j’" before a soft sound. */
const cutBefore = (small: string, next: string) =>
  /^(?:je|me|te|se|que)$/.test(small) && startsSoft(next) ? `${small.slice(0, -1)}’` : `${small} `;
const selves = ['me', 'te', 'se', 'nous', 'vous', 'se'];
const english = ['I', 'you', 'he', 'we', 'you', 'they'];

/** What a dictionary puts first isn't what a table needs. */
const meant: Record<string, string> = {
  pouvoir: 'to be able to',
  devoir: 'to have to',
  falloir: 'to be necessary',
  faire: 'to do',
  savoir: 'to know',
  pleuvoir: 'to rain',
  avoir: 'to have',
  être: 'to be',
  tenir: 'to hold',
  sentir: 'to feel',
  poser: 'to put down',
  tirer: 'to pull',
  essayer: 'to try',
  emmener: 'to take along',
  ramener: 'to bring back',
  rendre: 'to give back',
  sortir: 'to go out',
  partir: 'to leave',
  rappeler: 'to call back',
  asseoir: 'to seat',
  laisser: 'to let',
  changer: 'to change',
  réussir: 'to succeed',
  apercevoir: 'to catch sight of',
  acheter: 'to buy',
  crier: 'to shout',
  permettre: 'to allow',
  habiter: 'to live',
  'se laver': 'to wash',
  'se lever': 'to get up',
  'se coucher': 'to go to bed',
  'se réveiller': 'to wake up',
  "s'habiller": 'to get dressed',
  'se souvenir': 'to remember',
  "s'asseoir": 'to sit down',
  'se promener': 'to go for a walk',
  'se passer': 'to happen',
  'se taire': 'to be quiet',
  'se mettre': 'to start',
  'se sentir': 'to feel',
  'se tromper': 'to be wrong',
  "s'occuper": 'to take care',
  "s'arrêter": 'to stop',
  "s'ennuyer": 'to be bored',
};
/** "Se lever" beside "lever", where that means something of its own. */
export const withSelf = (verb: string): string | null =>
  [`se ${verb}`, `s'${verb}`].find((one) => one in meant) ?? null;
/** "I knew" and not "I was knowing". */
const still = new Set(
  'know have want believe seem love need cost mean own hold see hear remember please'.split(' '),
);
const am = ['am', 'are', 'is', 'are', 'are', 'are'];
const were = ['was', 'were', 'was', 'were', 'were', 'were'];

type Say = (person: number) => string;
function englishOf(said: string | null) {
  const meaning = said?.replace(/\s+/g, ' ');
  const [, first, rest] = /^to (\p{L}+)(.*)$/u.exec(meaning ?? '') ?? [];
  if (!first || /^(?:can|must|may)$/.test(first)) return null;
  const isBe = first === 'be';
  const now: Say = (at) => (isBe ? am[at] : at === 2 ? third(first) : first) + rest;
  const before: Say = (at) => (isBe ? were[at] : beforeNow(first)) + rest;
  const have: Say = (at) => (at === 2 ? 'has' : 'have');
  return {
    now,
    before,
    happened: ((at) => `${before(at)}, ${have(at)} ${done(first)}${rest}`) as Say,
    // "I was being" says less than "I used to be".
    was: ((at) =>
      isBe
        ? `${were[at]}${rest}`
        : still.has(first)
          ? before(at)
          : `${were[at]} ${doing(first)}${rest}`) as Say,
    had: (() => `had ${done(first)}${rest}`) as Say,
    will: (() => `will ${first}${rest}`) as Say,
    would: (() => `would ${first}${rest}`) as Say,
    plain: first + rest,
    done: done(first) + rest,
    doing: doing(first) + rest,
  };
}

/** The verb of a word, as "manger" for "mange", when its forms are sure. */
export function verbOf(word: string, dictionary: Dictionary): string | null {
  const bare = bareWord(word);
  const found = [bare, ...dictionary.of(bare).flatMap(({ base, kind }) => (kind === 'v' ? [base] : []))];
  return found.find((one) => verbTable(one, dictionary) !== null) ?? null;
}

/** All tenses of a verb, also for "se laver". Null when it is no verb, or one whose forms aren't sure. */
export function verbTable(name: string, dictionary: Dictionary): Verb | null {
  const verb = bareWord(name).replace(/’/g, "'");
  const [, self, base] = /^(s'|se )?(\p{L}+)$/u.exec(verb) ?? [];
  if (!base) return null;
  const verbIn = (one: string) => dictionary.of(one).find(({ kind, base }) => kind === 'v' && base === one);
  const own = verbIn(verb);
  // The dictionary has few with "se". The forms are sure without it, and only the English is missing.
  const entry = own ?? (self && verbIn(base));
  const forms = entry && formsOf(base);
  if (!forms) return null;
  const meaning = meant[verb] ?? (own ? shortMeaning(own, verb, null) : null);
  const says = englishOf(meaning);
  const isOnly = onlyIl.test(verb);
  const persons = isOnly ? [2] : [0, 1, 2, 3, 4, 5];

  /** "Je me", "j’", "que tu te" before a form. */
  const whoOf = (person: number, form: string, hasThat: boolean) => {
    const own = self ? selves[person] : '';
    const inner = own && cutBefore(own, form);
    const who = cutBefore(people[person], inner || form) + inner;
    return hasThat ? cutBefore('que', who) + who : who;
  };
  const rowsOf = (six: string[], say?: Say | null, hasThat = false): VerbRow[] =>
    persons.map((person) => {
      const form = six.length === 1 ? six[0] : six[person];
      const they = isOnly ? 'it' : english[person];
      return {
        who: whoOf(person, form, hasThat),
        form,
        english: say ? `${hasThat ? 'that ' : ''}${they} ${say(person)}` : null,
      };
    });
  const isWithEtre = !!self || withEtre.test(base);
  const helper = formsOf(isWithEtre ? 'être' : 'avoir')!;
  /** One more of them gets an s: "nous sommes allés". "Vous" can be one person too. */
  const doneWith = (person: number) =>
    isWithEtre && (person === 3 || person === 5) && !/[sx]$/.test(forms.done) ? `${forms.done}s` : forms.done;
  const together = (six: string[]) => six.map((form, person) => `${form} ${doneWith(person)}`);
  const order = forms.order.map((form, at): VerbRow => {
    const end = self ? ['-toi', '-nous', '-vous'][at] : '';
    return {
      who: '',
      form: form + end,
      english: says && (at === 1 ? `let’s ${says.plain}` : `${says.plain}!`),
    };
  });
  const spelled = /ayer$/.test(base)
    ? `“${forms.now[2]}” is also written “${base.slice(0, -1)}”, and both are right.`
    : /asseoir$/.test(base)
      ? 'People also say “assois” and “assoit”, and both are right.'
      : null;
  const aboutPast =
    isWithEtre && !isOnly
      ? `It goes with “être”. A woman writes “${forms.done}e”, and women write “${forms.done}es”.${
          both.test(base) && !self ? ' With a thing that is moved it goes with “avoir”.' : ''
        }`
      : null;
  const tenses: Tense[] = [
    {
      id: 'now',
      name: 'Now',
      french: 'présent',
      use: 'What is going on, and what is always so.',
      rows: rowsOf(forms.now, says?.now),
      note: spelled,
    },
    {
      id: 'happened',
      name: 'Happened',
      french: 'passé composé',
      use: 'What happened, and is over. This is the past you hear most.',
      rows: rowsOf(together(helper.now), says?.happened),
      note: aboutPast,
    },
    {
      id: 'was',
      name: 'Was',
      french: 'imparfait',
      use: 'How it was, what was going on, and what used to be.',
      rows: rowsOf(forms.was, says?.was),
    },
    {
      id: 'will',
      name: 'Will',
      french: 'futur',
      use: `What will be. For something soon, people say “je vais ${self ? cutBefore('me', base) : ''}${base}”.`,
      rows: rowsOf(forms.will, says?.will),
    },
    {
      id: 'would',
      name: 'Would',
      french: 'conditionnel',
      use: 'What would be, if something else were so. Also to ask politely.',
      rows: rowsOf(forms.would, says?.would),
    },
    {
      id: 'that',
      name: 'After que',
      french: 'subjonctif',
      use: 'After “il faut que”, a wish or a feeling.',
      rows: rowsOf(forms.that, says?.now, true),
    },
    ...(order.length > 0 && !isOnly
      ? [
          {
            id: 'order',
            name: 'Do it',
            french: 'impératif',
            use: 'To one friend, to all of us, and to “vous”.',
            rows: order,
          },
        ]
      : []),
    {
      id: 'had',
      name: 'Had',
      french: 'plus-que-parfait',
      use: 'What had already happened before something else.',
      rows: rowsOf(together(helper.was), says?.had),
      note: aboutPast,
    },
    {
      id: 'novel',
      name: 'In novels',
      french: 'passé simple',
      use: 'The past of books. Nobody says it, but you will read it.',
      rows: rowsOf(forms.novel, says?.before),
    },
    {
      id: 'shapes',
      name: 'Other',
      french: 'participes',
      use: 'What is done, and “while doing it”.',
      rows: [
        { who: '', form: forms.done, english: says?.done ?? null },
        {
          who: `en ${self ? cutBefore('se', forms.meanwhile) : ''}`,
          form: forms.meanwhile,
          english: says && `while ${says.doing}`,
        },
      ],
    },
  ];
  return { verb, meaning, tenses };
}

/** Which of them sound the same, as je, tu, il and ils of "manger". `soundOf` has the sign of a form. */
export function alike(rows: VerbRow[], soundOf: (form: string) => string | null): string[] {
  const groups = new Map<string, string[]>();
  for (const { who, form } of rows) {
    const sound = soundOf(form);
    const person = /(?:^|[\s’])(je|j|tu|ils?|nous|vous)[\s’]/.exec(who)?.[1];
    if (!sound || !person) continue;
    groups.set(sound, [...(groups.get(sound) ?? []), person === 'j' ? 'je' : person]);
  }
  return [...groups.values()].sort((a, b) => b.length - a.length)[0] ?? [];
}
