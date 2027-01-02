/** Tells French from English, so each sentence gets a voice of its own language. A text can have both, as in a lesson. */

export type Language = 'en' | 'fr';

const setOf = (words: string) => new Set(words.split(' '));
// Words that are common in both, such as "on", "or" and "son", say nothing and are left out.
const french = setOf(
  'le la les un une des à ça cela celle celui ceux quel quelle quels quelles moi toi aucun environ voir du de et est sont était être avec pour dans sur pas ne que qui quoi où ce cette ces ' +
    'je tu il elle nous vous ils elles mon ma mes ton ta tes sa ses notre votre leur leurs au aux mais donc ' +
    'car très bien plus moins tout tous toute toutes aussi comme quand comment pourquoi parce chez sans sous ' +
    'entre avant après depuis toujours jamais encore déjà ici là peu beaucoup fait faire dit dire va vais ' +
    'avait ont avons avez suis êtes sommes peut peux veux veut faut deux trois quatre cinq jour jours homme ' +
    'ou puis soit voire selon vers dont alors ainsi ensuite chaque plusieurs avoir ' +
    'femme hommes femmes enfants petit petite grand grande petits petites grands grandes dix huit neuf cent mille',
);
const english = setOf(
  'the of and to in is are was were be been it its that this these those with for from by at he she they we ' +
    'you i my your his her their our not no do does did have has had will would can could should what which ' +
    'who when where why how there here then than if because so very just about into over after before again ' +
    'only also more most some any all out up down an',
);
/** Said by themselves these leave no doubt. */
const surelyFrench = setOf(
  'bonjour bonsoir salut merci oui non voilà monsieur madame mademoiselle français française',
);
const surelyEnglish = setOf('hello thanks please yes goodbye mister');
/** As in "l'été", "qu'il" and "j'ai". */
const cut = /^(?:l|d|j|n|qu|c|s|m|t|jusqu|lorsqu|puisqu)['’]\p{L}/u;
const accent = /[àâçèéêëîïôùûœ]/u;

/** One of the common words, in small letters. */
export const isCommonFrench = (word: string) => french.has(word);

function score(text: string) {
  let [fr, en] = [0, 0];
  for (const [word] of text.toLowerCase().matchAll(/[\p{L}'’]+/gu)) {
    if (surelyFrench.has(word) || cut.test(word)) fr += 2;
    else if (french.has(word)) fr += 1;
    if (surelyEnglish.has(word) || /^\p{L}+['’](?:s|t|re|ve|ll|m|d)$/u.test(word)) en += 2;
    else if (english.has(word)) en += 1;
    if (accent.test(word)) fr += 0.6;
  }
  return { fr, en };
}

/** For a few words that stand beside their translation: even one word is enough. Null when nothing tells. */
export function sideOf(text: string): Language | null {
  const { fr, en } = score(text);
  return fr > en ? 'fr' : en > fr ? 'en' : null;
}

/** French words that English uses too, as in "plus size", and others that stand in names, as in "La Paz". */
const shared = setOf('plus car six dire sans fait');
const inNames = setOf('la le les un une des du de chez mon petit petite grand grande tout mille');
/** One word that English doesn't have. In a whole sentence, "Le soleil brille.", a small one is enough. */
const hasFrench = (text: string) => {
  const isSentence = /[.!?…]\s*$/.test(text);
  return [...text.toLowerCase().matchAll(/\p{L}+/gu)].some(
    ([word]) => french.has(word) && !shared.has(word) && (isSentence || !inNames.has(word)),
  );
};

/** `around` is the language around it. A sentence only leaves that when its words are clear. */
export function languageOf(text: string, around?: Language): Language {
  const { fr, en } = score(text);
  if (fr >= 2 && fr > en * 1.6) return 'fr';
  if (en >= 2 && en > fr * 1.6) return 'en';
  // A short line with something French in it and nothing English.
  if (en === 0 && fr > 1.5) return 'fr';
  // By itself, as in "Orla remonte son horloge chaque soir", one French word and no English one are enough.
  if (around === undefined && en === 0 && hasFrench(text)) return 'fr';
  return around ?? 'en';
}
