/** Asks the translator, one thing after another, and remembers what it said. */

import { Dictionary } from '@/domain/dictionary';
import { languageOf, type Language } from '@/domain/language';
import { placesToMark, translationOf, unknownIn, type Translation } from '@/domain/translation';
import { assetText } from '@/files/asset-text';
import { translator } from '@/translate/translator';
import type { TranslatorState } from '@/translate/translator.types';

import { decks, openDeck } from './deck';
import { store } from './store';

/** `null` is one that didn't work. */
type State = {
  state: TranslatorState | 'unknown';
  isLoading: boolean;
  done: Map<string, Translation | null>;
};
export const translating = store<State>({ state: 'unknown', isLoading: false, done: new Map() });

/** So many are kept. A long read would fill the memory otherwise. */
const most = 400;
const keyOf = (text: string, language: Language) => `${language} ${text}`;
export const translationIn = (
  { done }: State,
  text: string,
  language: Language = 'fr',
): Translation | null | undefined => done.get(keyOf(text, language));

export async function lookAtTranslator(): Promise<void> {
  const state = await translator.state().catch(() => 'none' as const);
  if (state !== translating.get().state) translating.set({ state });
}

export async function getLanguages(): Promise<void> {
  if (translating.get().isLoading) return;
  translating.set({ isLoading: true });
  await translator.download().catch(() => false);
  translating.set({ isLoading: false });
  await lookAtTranslator();
}

let queue: { text: string; language: Language }[] = [];
let isBusy = false;

/** Asks for a translation. What someone waits for goes before what is only got ready. */
export function askFor(
  text: string,
  { language = 'fr', isSoon = true }: { language?: Language; isSoon?: boolean } = {},
) {
  if (!text.trim() || translationIn(translating.get(), text, language)) return;
  queue = queue.filter((one) => one.text !== text);
  if (isSoon) queue.unshift({ text, language });
  else queue.push({ text, language });
  void work();
}

/** Nobody looks at it any more, such as a line that was scrolled away. */
export const forget = (text: string) => void (queue = queue.filter((one) => one.text !== text));

async function work() {
  if (isBusy) return;
  isBusy = true;
  try {
    if (translating.get().state !== 'ready') await lookAtTranslator();
    if (translating.get().state !== 'ready') return void (queue = []);
    for (let next = queue.shift(); next; next = queue.shift()) {
      const found = await translate(next.text, next.language).catch(() => null);
      const old = [...translating.get().done].slice(-most);
      translating.set({ done: new Map([...old, [keyOf(next.text, next.language), found]]) });
    }
  } finally {
    isBusy = false;
  }
}

const single = new Map<string, string>();

let opening: Promise<Dictionary> | null = null;
/** It takes a moment to open, so that is done when someone first translates. */
export const openDictionary = () =>
  (opening ??= assetText(require('../../assets/french/words.txt'))
    .then((text) => new Dictionary(text))
    .catch(() => {
      opening = null;
      return new Dictionary();
    }));

async function translate(text: string, language: Language): Promise<Translation> {
  const [dictionary, found] = await Promise.all([
    openDictionary(),
    translator.translate(text, placesToMark(text, language), language),
    openDeck(),
  ]);
  const unknown = unknownIn(language === 'fr' ? text : found.text, dictionary).filter(
    (word) => !single.has(word),
  );
  // Without the single words the rest is still worth showing.
  const meanings = unknown.length > 0 ? await translator.single(unknown).catch(() => []) : [];
  unknown.forEach((word, at) => meanings[at] && single.set(word, meanings[at].toLowerCase()));
  return translationOf(text, language, found, single, dictionary, decks.get().deck);
}

// With another deck, other words have a card.
let marked = decks.get().deck;
decks.subscribe(() => {
  const { deck } = decks.get();
  if (deck === marked) return;
  marked = deck;
  translating.set({ done: new Map() });
});

/** The language of something that was typed. French is what is learned here, so it wins when nothing is clear. */
export const typedLanguage = (text: string): Language => languageOf(text, 'fr');
