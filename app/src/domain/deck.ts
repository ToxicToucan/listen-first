/** A deck of French words from Anki. It tells what each field of a card is, and finds the card of a word in any form. */

import { bareWord } from './dictionary';

export type DeckWord = {
  word: string;
  meaning: string;
  /** An example, and what it means. */
  line: string;
  english: string;
};
export type DeckFile = { name: string; words: DeckWord[] };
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
const isSentence = /sentence|example|exemple|phrase|context/i;
const isEnglish = /english|translation|traduction|meaning|definition|gloss|\ben\b/i;
const isNoText =
  /audio|sound|image|picture|\bipa\b|pronunciation|note|tag|\bid\b|rank|freq|number|sort|index|hint/i;
function roleOf(name: string): Role | null {
  if (isNoText.test(name)) return null;
  if (isSentence.test(name)) return isEnglish.test(name) ? 'english' : 'line';
  if (isEnglish.test(name) || /^back$/i.test(name)) return 'meaning';
  return /word|french|fran[cç]ais|\bmot\b|expression|target|vocab|lemma|^front$/i.test(name) ? 'word' : null;
}

/** Which field is what, from its names. A deck without clear names has the word first and its meaning second. */
export function rolesOf(names: string[]): Partial<Record<Role, number>> {
  const roles: Partial<Record<Role, number>> = {};
  names.forEach((name, at) => {
    const role = roleOf(name);
    if (role) roles[role] ??= at;
  });
  if (roles.word === undefined || roles.meaning === undefined) return { word: 0, meaning: 1 };
  return roles;
}

export function deckOf(name: string, notes: Note[]): DeckFile {
  const words = notes.map(({ names, values }): DeckWord => {
    const roles = rolesOf(names);
    const field = (role: Role) => plainField(values[roles[role] ?? -1] ?? '');
    return { word: field('word'), meaning: field('meaning'), line: field('line'), english: field('english') };
  });
  return { name, words: words.filter(({ word, meaning }) => word && meaning && word.length < 60) };
}

/** What a card can be found by: "le chat", "se lever (v)" and "beau, belle" are chat, lever, beau and belle. */
const namesOf = (word: string): string[] =>
  bareWord(word.replace(/\([^)]*\)/g, ' '))
    .split(/[,;/]|\s-\s/)
    .map((one) => one.trim())
    .flatMap((one) => [one, one.replace(/^(?:(?:le|la|les|un|une|des|se) |l'|s')/, '')])
    .filter(Boolean);

export class Deck {
  private readonly found = new Map<string, DeckWord>();

  constructor(readonly file: DeckFile) {
    for (const word of file.words) {
      for (const name of namesOf(word.word)) if (!this.found.has(name)) this.found.set(name, word);
    }
  }

  /** The first of these that has a card. */
  find(names: string[]): DeckWord | null {
    for (const name of names) {
      const word = this.found.get(bareWord(name));
      if (word) return word;
    }
    return null;
  }
}
