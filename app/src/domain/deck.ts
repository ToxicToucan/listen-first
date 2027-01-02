/** A deck of French words from Anki. It tells what each field of a card is, and finds the card of a word in any form. */

import { bareWord } from './dictionary';
import { allSigns } from './sound';
import type { Entry } from './zip';

export type CardKind = 'n' | 'v' | 'other';
export type DeckWord = {
  word: string;
  meaning: string;
  /** An example, and what it means. */
  line: string;
  english: string;
  /** Other forms and words of the same family that are on the card. */
  forms: string[];
  /** Names of files in the deck: the word and the example as sound, and a picture. */
  sound?: string;
  lineSound?: string;
  picture?: string;
  /** How it sounds, in the signs that we have too. */
  signs?: string;
  /** If it can be a noun, a verb, or something else, when the deck says so. */
  kinds?: CardKind[];
  /** Our own, for a common word that decks leave out. */
  isOurs?: boolean;
};
export type DeckFile = {
  name: string;
  words: DeckWord[];
  /** The deck itself, kept on the phone, and where its files are in it. */
  source?: string;
  media?: Record<string, Entry>;
  /** Its words have no line under them in a translation. */
  isPlain?: boolean;
};
/** One note as Anki keeps it. */
export type Note = { names: string[]; values: string[] };

const entities: Record<string, string> = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
/** A field is a bit of a web page, with sounds and gaps in signs of Anki's own. */
export const plainField = (html: string): string =>
  html
    .replace(/<(style|script)[\s\S]*?<\/\1>/gi, '')
    .replace(/\[(?:sound|anki):[^\]]*\]/gi, '')
    .replace(/\{\{c\d+::(.*?)(?:::.*?)?\}\}/g, '$1')
    .replace(/<\/?(?:br|div|p|li)\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&(\w+);/g, (all, name) => entities[name.toLowerCase()] ?? all)
    .split('\n')
    .map((row) => row.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');

type Role = keyof DeckWord;
type Roles = Partial<Record<Role, number[]>>;
const isSentence = /sentence|example|exemple|phrase|context/i;
const isEnglish = /english|translation|traduction|meaning|definition|gloss|\ben\b/i;
const isSound = /audio|sound/i;
const isNoText = /pronunciation|note|tag|\bid\b|rank|freq|number|sort|index|hint|front of/i;
function roleOf(name: string): Role | null {
  if (isSound.test(name)) return isSentence.test(name) ? 'lineSound' : 'sound';
  if (/image|picture/i.test(name)) return 'picture';
  if (/\bipa\b/i.test(name)) return 'signs';
  if (/part of speech/i.test(name)) return 'kinds';
  if (isNoText.test(name)) return null;
  if (isSentence.test(name)) return isEnglish.test(name) ? 'english' : 'line';
  if (/\bforms?\b|\badditions?\b/i.test(name)) return 'forms';
  if (isEnglish.test(name) || /^back$/i.test(name)) return 'meaning';
  return /word|french|fran[cç]ais|\bmot\b|expression|target|vocab|lemma|^front$/i.test(name) ? 'word' : null;
}

/** Which fields are what, from their names. A deck without clear names has the word first and its meaning second. */
export function rolesOf(names: string[]): Roles {
  const roles: Roles = {};
  names.forEach((name, at) => {
    const role = roleOf(name);
    if (role) roles[role] = [...(roles[role] ?? []), at];
  });
  // With definitions there too, "Translation" is what the example means.
  const isTranslation = (at: number) => /^(translation|traduction)$/i.test(names[at]);
  const { meaning = [], line, english } = roles;
  if (line && !english && meaning.some(isTranslation) && !meaning.every(isTranslation)) {
    roles.english = meaning.filter(isTranslation);
    roles.meaning = meaning.filter((at) => !isTranslation(at));
  }
  return roles.word && roles.meaning ? roles : { word: [0], meaning: [1] };
}

const soundIn = (field: string) => /\[sound:([^\]]+)\]/.exec(field)?.[1];
const pictureIn = (field: string) => /<img[^>]+src\s*=\s*["']?([^"'>]+)/i.exec(field)?.[1];

/** "un/une enfant" and "nm, v" say what a card is about, and so does the French with its "une". */
function kindsIn(word: string, meaning: string, said: string): CardKind[] | undefined {
  const text = said || [...meaning.matchAll(/^\(([a-z]+)\./gm)].map(([, one]) => one).join(',');
  const kinds = text
    .split(/[,/]/)
    .map((one) => one.replace(/[()]/g, '').trim())
    .filter(Boolean)
    .map((one): CardKind => (/^v/.test(one) ? 'v' : /^n(?:[mf(]|$|adj|pl|i)/.test(one) ? 'n' : 'other'));
  if (kinds.length === 0 && /^(?:une?(?:\/une)?|le|la|les|des) |^l['’]/i.test(word)) return ['n'];
  return kinds.length > 0 ? [...new Set(kinds)] : undefined;
}

/** Decks write some signs in their own way. What isn't clear then is left out. */
function signsIn(text: string): string | undefined {
  const signs = text
    .replace(/^[[/]|[\]/]$/g, '')
    .split(',')[0]
    .replace(/[ˈˌ.ː()\s]/g, '')
    .replace(/[ʀr]/g, 'ʁ')
    .replace(/g/g, 'ɡ')
    .replace(/\u0342/g, '\u0303')
    .normalize('NFD');
  const all = signs.match(/.\u0303?/gu) ?? [];
  return all.length > 0 && all.every((one) => allSigns.includes(one)) ? signs : undefined;
}

/** "nm: politician" among the other forms is a meaning. */
const isMeaning = (text: string) => /^n[mf][^:]*: /.test(text);
const asMeaning = (text: string) =>
  text
    .split(/[;,] (?=n[mf])/)
    .map((one) => one.replace(/^(n)([mf]): /, '($1.$2.) '))
    .join('\n');

export function deckOf(name: string, notes: Note[]): DeckFile {
  const words = notes.map(({ names, values }): DeckWord => {
    const roles = rolesOf(names);
    const fields = (role: Role) => (roles[role] ?? []).map((at) => values[at] ?? '');
    const texts = (role: Role) => fields(role).map(plainField).filter(Boolean);
    const forms = texts('forms').map((one) => one.replace(/^\(?\+\s*|\)$/g, ''));
    const word = texts('word')[0] ?? '';
    const more = forms.filter(isMeaning).map(asMeaning);
    const meaning = (more.length > 0 ? more : texts('meaning')).join('\n');
    const kinds = kindsIn(word, meaning, texts('kinds').join(','));
    const signs = signsIn(texts('signs')[0] ?? '');
    return {
      word,
      meaning,
      line: texts('line')[0] ?? '',
      english: texts('english')[0] ?? '',
      forms: forms.filter((one) => !isMeaning(one)),
      ...(kinds && { kinds }),
      ...(signs && { signs }),
      // A deck without a field for it has the sound beside the word.
      sound: [...fields('sound'), ...fields('word')].map(soundIn).find(Boolean),
      lineSound: [...fields('lineSound'), ...fields('line')].map(soundIn).find(Boolean),
      picture: fields('picture').map(pictureIn).find(Boolean),
    };
  });
  return { name, words: words.filter(({ word, meaning }) => word && meaning && word.length < 60) };
}

/** The names of the files in a deck, which are only numbers in the ZIP. Old decks say it in JSON, new ones in a list of Google's kind. */
export function mediaNames(bytes: Uint8Array): Map<string, string> {
  const names = new Map<string, string>();
  const text = new TextDecoder();
  if (bytes[0] === 0x7b) {
    for (const [number, name] of Object.entries(JSON.parse(text.decode(bytes))))
      names.set(String(name), number);
    return names;
  }
  let at = 0;
  const number = () => {
    let [value, times] = [0, 1];
    for (;;) {
      const byte = bytes[at++] ?? 0;
      value += (byte & 127) * times;
      if (byte < 128) return value;
      times *= 128;
    }
  };
  for (let count = 0; at < bytes.length; count++) {
    number();
    const length = number();
    const end = at + length;
    while (at < end) {
      const tag = number();
      if ((tag & 7) !== 2) number();
      else {
        const long = number();
        if (tag >> 3 === 1) names.set(text.decode(bytes.subarray(at, at + long)), String(count));
        at += long;
      }
    }
    at = end;
  }
  return names;
}

/** The name of the deck in its own words. A part of a larger deck has the name of the whole. */
export const deckName = (names: string[]): string | null => {
  const whole = new Set(
    names.map((name) => name.split(/\x1f|::/)[0].trim()).filter((name) => name && name !== 'Default'),
  );
  return whole.size === 1 ? [...whole][0] : null;
};

/** What a card can be found by: "le chat", "se lever (v)" and "beau, belle" are chat, lever, beau and belle. */
const namesOf = (word: string): string[] =>
  bareWord(word.replace(/\([^)]*\)/g, ' '))
    .replace(/^(?:un|le)\/(?=(?:une|la) )/, '')
    .split(/[,;/]|\s-\s/)
    .map((one) => one.trim())
    .flatMap((one) => [one, one.replace(/^(?:(?:le|la|les|un|une|des|se) |l'|s')/, '')])
    .filter(Boolean);

/** The word itself: "chat" for "le chat". */
export const nameOf = ({ word }: DeckWord): string => namesOf(word)[1] ?? word;

/** As it is on the card, with "une" but without notes such as "(v)": "une histoire". */
export const plainName = ({ word }: DeckWord): string =>
  word
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** True when the card is about this very word, so its sound says it. "Répète" is another sound than "répéter". */
export const isOnCard = ({ word }: DeckWord, text: string): boolean => namesOf(word)[0] === bareWord(text);

/** If a card can be about a word that is this in its sentence. "Il porte" isn't the door. */
function fits({ kinds }: DeckWord, kind: string | undefined): number {
  if (!kinds || !kind) return 1;
  if (kind === 'n' || kind === 'v') {
    if (kinds.includes(kind)) return 2;
    return kinds.includes('other') ? 1 : 0;
  }
  return kinds.includes('other') ? 2 : 1;
}

export class Deck {
  private readonly found = new Map<string, DeckWord[]>();
  private readonly own: Set<DeckWord>;

  constructor(readonly file: DeckFile) {
    this.own = new Set(file.words);
    const put = (name: string, word: DeckWord) => {
      const all = this.found.get(name) ?? [];
      if (!all.includes(word)) this.found.set(name, [...all, word]);
    };
    for (const word of file.words) for (const name of namesOf(word.word)) put(name, word);
    // A word with a card of its own isn't taken by another card that has it as a form.
    const named = new Set(this.found.keys());
    for (const word of file.words) {
      for (const name of word.forms.flatMap(namesOf)) if (!named.has(name)) put(name, word);
    }
  }

  has = (word: DeckWord): boolean => this.own.has(word);

  /** The card of the first of these that has one. `kind` is what the word is in its sentence, as in the dictionary. */
  find(names: string[], kind?: string): DeckWord | null {
    const all = names.flatMap((name) => {
      const bare = bareWord(name);
      // "Auprès de" is on the card of "auprès".
      return this.found.get(bare) ?? this.found.get(bare.replace(/ (?:de|du|des|d'|à|que)$/, '')) ?? [];
    });
    const best = Math.max(0, ...all.map((one) => fits(one, kind)));
    return best > 0 ? (all.find((one) => fits(one, kind) === best) ?? null) : null;
  }
}
