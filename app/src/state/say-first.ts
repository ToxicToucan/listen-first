/** Say it first: asks in English, leaves time to say it in French, and then says it. It goes on while the phone is locked. */

import { linesOnPage, type Line } from '@/domain/text';
import { partsOf } from '@/domain/gloss';
import {
  fromDeck,
  fromKept,
  fromText,
  inTurn,
  linesEach,
  secondsFor,
  turnsOf,
  type Asking,
  type Phrase,
  type What,
} from '@/domain/say-first';
import { library } from '@/storage/library';
import type { Command } from '@/voice/narrator';

import { browsing, openBooks } from './browsing';
import { decks, openDeck } from './deck';
import { getDesk, narrator } from './desk';
import { extras } from './extras';
import { keepSetting } from './keep';
import { store } from './store';
import { deckMark, marksNow, readStudy, study } from './study';
import { askFor, lookAtTranslator, translating, translationIn } from './translating';

export type From = 'kept' | 'deck' | 'text';
type Chosen = Asking & {
  from: From;
  /** Which deck, by its name. */
  deck?: string;
  what: What;
  /** The last new word of the deck that was asked. Next time it goes on there. */
  last?: string;
};
type SayFirst = Chosen & {
  /** What is asked, in order. Null until it is known. */
  phrases: Phrase[] | null;
  at: number;
};
export const sayFirst = store<SayFirst>({
  from: 'kept',
  what: 'words',
  wait: 'usual',
  isTwice: false,
  phrases: null,
  at: 0,
});
export const sayFirstSample = 'say first';

/**
 * The phrase in both languages. Undefined while it is being translated, and null when that isn't possible.
 * A page has to give what is known, or its first answer is kept.
 */
export function filled(phrase: Phrase | undefined, known = translating.get()): Phrase | null | undefined {
  if (!phrase?.line) return phrase ?? null;
  const { text, language } = phrase.line;
  const found = translationIn(known, text, language);
  return found ? { ...phrase, english: found.english, french: found.french } : found;
}

/** Words that someone learns are asked more often. Without marks those are the kept ones. */
/** The deck that was picked, or else the first. */
export const askedDeck = (name: string | undefined, all = decks.get().all) =>
  all.find(({ file }) => file.name === name) ?? all[0];

function listNow({ from, deck, what, last }: Chosen): Phrase[] {
  const marks = marksNow();
  const dictionary = browsing.get().books?.dictionary ?? null;
  if (from === 'kept') return fromKept(study.get().words, what, dictionary);
  if (from === 'deck')
    return fromDeck(
      askedDeck(deck)?.file.words ?? [],
      what,
      (word) => {
        const mark = deckMark(word);
        return mark === 'known' && !extras.get().known ? 'new' : mark;
      },
      last,
    );
  const { lines } = getDesk();
  const isLearning = ({ text, language }: Line) =>
    language === 'fr' &&
    partsOf(text).some(({ word }) => dictionary?.of(word).some(({ base }) => marks.get(base) === 'learning'));
  return fromText(linesOnPage(lines, narrator.now.line), isLearning);
}

/** Opens what is asked, from the start. */
export async function openSayFirst(): Promise<void> {
  const { sayFirst: saved } = await library.settings().catch(() => ({}) as Record<string, string>);
  if (saved && sayFirst.get().phrases === null) sayFirst.set(JSON.parse(saved) as Partial<Chosen>);
  await Promise.all([readStudy(), openDeck(), openBooks(), lookAtTranslator()]);
  // What was picked can be gone since then.
  const { from } = sayFirst.get();
  const isGone =
    (from === 'deck' && decks.get().all.length === 0) || (from === 'text' && getDesk().lines.length === 0);
  if (isGone) sayFirst.set({ from: 'kept' });
  deal();
}
function deal() {
  const phrases = inTurn(listNow(sayFirst.get()));
  // A text is asked from where it is being read.
  const here = getDesk().lines[narrator.now.line];
  const at = Math.max(
    0,
    phrases.findIndex(({ line }) => line && line === here),
  );
  sayFirst.set({ phrases, at });
  getReady(at);
}

export function chooseSayFirst(change: Partial<Chosen>) {
  const isOn = narrator.now.sample === sayFirstSample;
  narrator.hush();
  sayFirst.set(change);
  save();
  if (change.from || change.what) deal();
  // Another pause counts at once, and another list waits for Play.
  else if (isOn) askFrom(sayFirst.get().at);
}

function save() {
  const { from, what, wait, isTwice, last } = sayFirst.get();
  void keepSetting('sayFirst', JSON.stringify({ from, what, wait, isTwice, last }));
}

/** So many sentences are translated before they are asked. */
const ahead = 3;
function getReady(from: number) {
  const { phrases } = sayFirst.get();
  for (let at = from + ahead; at >= from; at--) {
    const phrase = phrases?.[at];
    if (phrase?.line && filled(phrase) === undefined) askFor(phrase.line.text, phrase.line);
  }
}

/** Seconds until each phrase, for the clock on the lock screen. */
function startsOf(phrases: Phrase[], asking: Asking): number[] {
  const starts = [0];
  for (const phrase of phrases) starts.push(starts.at(-1)! + secondsFor(phrase, asking));
  return starts;
}

export function askFrom(at: number) {
  const { phrases, wait, isTwice } = sayFirst.get();
  if (!phrases?.[at]) return;
  sayFirst.set({ at });
  const asking = { wait, isTwice };
  const each = linesEach(asking);
  const starts = startsOf(phrases, asking);
  narrator.previewFrom(
    sayFirstSample,
    at * each,
    (line) => {
      const number = Math.floor(line / each);
      if (!phrases[number]) return null;
      const phrase = filled(phrases[number]);
      if (phrase === undefined) {
        getReady(number);
        return undefined;
      }
      const turn = phrase && turnsOf(phrase, asking)[line % each];
      // What can't be translated is left out.
      return turn ?? { ...turnsOf(phrases[number], asking)[0], text: '', words: [], rest: 0 };
    },
    {
      handsFree: {
        title: 'Say it first',
        times: (line) => ({ done: starts[Math.floor(line / each)] ?? 0, all: starts.at(-1)! }),
        onCommand,
      },
    },
  );
}

/** At the end it starts again, with what is learned now. */
export function playSayFirst() {
  const { phrases, at } = sayFirst.get();
  if (phrases && at >= phrases.length - 1 && isOver) deal();
  isOver = false;
  askFrom(sayFirst.get().at);
}
let isOver = false;

/** To the phrase before or after. Back says the same one again once its answer was heard. */
export function goBySayFirst(step: 1 | -1) {
  const { at, phrases } = sayFirst.get();
  const isOn = narrator.now.sample === sayFirstSample;
  const to = Math.min((phrases?.length ?? 1) - 1, Math.max(0, step < 0 && isAnswered() ? at : at + step));
  if (isOn) askFrom(to);
  else {
    sayFirst.set({ at: to });
    getReady(to);
  }
}
/** Past the question of the phrase it is at. */
export function isAnswered(): boolean {
  const { sample, sampleLine } = narrator.now;
  return sample === sayFirstSample && sampleLine % linesEach(sayFirst.get()) > 0;
}

function onCommand(command: Command) {
  if (command === 'play') playSayFirst();
  else if (command === 'pause') narrator.hush();
  else goBySayFirst(command === 'forward' ? 1 : -1);
}

// The place goes along, also while nobody looks at the page.
narrator.subscribe(() => {
  const { sample, sampleLine } = narrator.now;
  if (sample !== sayFirstSample) return;
  const { at, phrases } = sayFirst.get();
  const now = Math.floor(sampleLine / linesEach(sayFirst.get()));
  isOver = now === (phrases?.length ?? 0) - 1 && isAnswered();
  if (now === at) return;
  sayFirst.set({ at: now });
  getReady(now);
  const phrase = phrases?.[now];
  if (sayFirst.get().from !== 'deck' || !phrase || phrase.isLearning) return;
  sayFirst.set({ last: phrase.french });
  save();
});
