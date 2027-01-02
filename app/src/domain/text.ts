/** Turns pasted text into paragraphs and lines, and works out how each word is said. */

import type { Heard } from './heard';
import { sayFrench } from './spoken-french';
import { languageOf, sideOf, type Language } from './language';
import { sayWords } from './spoken';

/** A word on the page. `say` is what the voice gets, which can be nothing or more than one word. */
export type Word = { from: number; to: number; say: string };
/** What is said in one go, usually a sentence. `para` tells which lines stand together. */
export type Line = {
  id: string;
  para: string;
  text: string;
  words: Word[];
  language: Language;
  isHead: boolean;
  /** Seconds of quiet after it. */
  rest: number;
  /** Small print at the bottom of a page. */
  isNote?: boolean;
  /** It is never read, and dimmed. */
  isSkipped?: boolean;
  /** Where it is said in a recording. Then that is played, and no voice reads it. */
  heard?: Heard;
};
export type Paragraph = { text: string; isHead: boolean };

const bullet = /^\s*(?:[-*•‣◦▪]|\d{1,3}[.)])\s+/;
/** Two letters that belong together after a line break cut the word. */
const cutWord = /(\p{Ll})[-‐]$/u;

/**
 * Paragraphs of a pasted text. Text from an email or a PDF often breaks every line at one width, and a
 * voice would stop at each of them, so those lines are put back together.
 */
export function paragraphsOf(pasted: string): Paragraph[] {
  const lines = pasted
    .replace(/\r\n?/g, '\n')
    .replace(/[\u00ad\u200b\ufeff]/g, '')
    .replace(/[\u00a0\t]/g, ' ')
    .split('\n')
    .map((line) => line.trimEnd());
  const full = lines.filter((line) => line.length > 0);
  const longest = full.reduce((most, { length }) => Math.max(most, length), 0);
  const long = full.filter(({ length }) => length > longest * 0.7).length;
  const isWrapped = full.length > 2 && longest >= 40 && longest <= 110 && long >= full.length * 0.4;

  const found: Paragraph[] = [];
  let last = '';
  for (const raw of lines) {
    // A quote in an email, and a row of a table in Markdown, which ChatGPT gives.
    const line = raw.replace(/^\s*>+\s?/, '').replace(/^\s*\|(.*)\|\s*$/, (_, cells: string) =>
      cells
        .split('|')
        .map((cell) => cell.trim())
        .filter(Boolean)
        .join(', '),
    );
    const head = /^\s{0,3}#{1,6}\s+(.*?)\s*#*$/.exec(line);
    if (!line.trim() || /^\s*(?:[-*_=:,]\s*){3,}$/.test(line) || /^\s*```/.test(line)) {
      last = '';
      continue;
    }
    if (head) {
      found.push({ text: plain(head[1]), isHead: true });
      last = '';
      continue;
    }
    // A long row without an end, and then a small letter, is a cut of some mail program.
    const isCut = last.length >= 55 && !/[.!?:;…]["”’»)]*$/.test(last) && /^\p{Ll}/u.test(line);
    const goesOn = (isCut || (isWrapped && last.length > longest * 0.6)) && !bullet.test(line);
    const before = found.at(-1);
    if (goesOn && before) before.text = join(before.text, plain(line.trim()));
    else found.push({ text: plain(line.trim()), isHead: false });
    last = line;
  }
  return found.filter(({ text }) => /[\p{L}\p{N}]/u.test(text));
}

/** Two halves of a paragraph. A word that was cut at the end of a line becomes whole again. */
export const join = (before: string, after: string): string =>
  cutWord.test(before) && /^\p{Ll}/u.test(after) ? before.slice(0, -1) + after : `${before} ${after}`;

/** Leaves out the signs of Markdown. */
const plain = (text: string) =>
  text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\((?:https?:|mailto:|\/|#)[^)]*\)/g, '$1')
    .replace(/(\*\*|__)(?=\S)(.+?)(?<=\S)\1/g, '$2')
    .replace(/(?<![\w*])[*_](?=\S)(.+?)(?<=\S)[*_](?![\w*])/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^- \[[ x]\]\s*/i, '• ')
    .replace(/^[-*]\s+/, '• ');

/** A dot after one of these doesn't end a sentence. */
const short =
  /(?:^|[\s("“])(?:\p{Lu}|Mr|Mrs|Ms|Dr|Prof|Univ|Fr|St|Sr|Jr|Lt|Col|Sgt|Capt|Cpt|Cmdr|Maj|Gen|Gov|Rev|Hon|Sen|Rep|Mt|Ft|Messrs|MM|Bd|Mmes?|Mlles?|vs|Fig|Figs|No|Nos|pp?|vol|ch|al|etc|approx|e\.g|i\.e|cf|a\.m|p\.m|a\.k\.a|Op)\.["”’)]*$/u;
/** "J.R.R. Tolkien" goes on and "in the U.S. The" doesn't, so the word that follows decides. */
const letters = /(?:^|[\s("“])(?:\p{Lu}\.){2,}$/u;
const starter =
  /^["“‘'(]*(?:The|This|That|These|Those|There|It|He|She|They|We|You|I|His|Her|Its|Their|Our|My|In|On|At|As|For|From|But|And|So|If|When|While|After|Before|However|What|Who|Why|How|Then)(?![\p{L}.-])/u;
/** And a dot after one of these doesn't when a number follows, as in "Jan. 5" and "no. 7". */
const shortBeforeNumber =
  /(?:^|[\s("“])(?:Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec|janv|févr|avr|juil|déc|[Nn]os?|[Ff]igs?|[Aa]pprox|[Oo]pp?|[bdr]|[Cc]h(?:ap)?|[Tt]él|[Ss]ec|[Pp]ara|[Ee]q|ext|[Aa]pt|[Ll]v|tabl|[Vv]ol|[Aa]rt|[Éé]d|[Ee]nv|th|ca?)\.$/u;
/** A line that is longer than this is cut at a comma, so a jump back never goes far. */
const longest = 320;

/** The sentences of a paragraph, with every letter kept. */
export function sentencesOf(text: string): string[] {
  const found: string[] = [];
  let start = 0;
  const push = (end: number) => {
    const sentence = text.slice(start, end);
    if (sentence.trim()) found.push(...shorter(sentence.trim()));
    start = end;
  };
  for (const { index, 0: end } of text.matchAll(
    /[.!?…]+(?:["”’')\]]|\s?»)*(?:\[\d+\])*\s+(?=(?:["“‘'([]|«\s?)*[\p{Lu}\p{N}])|[。！？]/gu,
  )) {
    const to = index + end.length;
    const before = text.slice(start, to).trimEnd();
    if (letters.test(before) ? !starter.test(text.slice(to)) : short.test(before)) continue;
    // The dots in a table of contents lead to the number of the page.
    if (/(?:\.\s?){4,}$/.test(before) && /^\p{N}/u.test(text.slice(to))) continue;
    // The number of a step belongs to it.
    if (start === 0 && /^\d{1,3}\.$/.test(before)) continue;
    // "av. Foch" and "pl. Monge" are streets.
    if (/(?:^|\s|['’])(?:[Aa]v|[Aa]pr|[Pp]l)\.$/.test(before)) continue;
    if (/^\p{N}/u.test(text.slice(to)) && shortBeforeNumber.test(before)) continue;
    push(to);
  }
  push(text.length);
  return found;
}

function shorter(sentence: string): string[] {
  if (sentence.length <= longest) return [sentence];
  const middle = sentence.length / 2;
  // The pause nearest to the middle, or else any space there.
  const near = (pattern: RegExp) =>
    [...sentence.matchAll(pattern)]
      .map(({ index, 0: found }) => index + found.length)
      .filter((at) => at > 40 && at < sentence.length - 40)
      .sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle))[0];
  const at = near(/[;:,—–]\s+/g) ?? near(/\s+/g) ?? Math.round(middle);
  return [...shorter(sentence.slice(0, at).trim()), ...shorter(sentence.slice(at).trim())];
}

/** Where words stand in a line. The only place that splits it, so a language without spaces can come later. */
const placesOf = (text: string) => [...text.matchAll(/\S+/g)].map(({ index, 0: word }) => ({ index, word }));

/** The words of a line. A French voice knows its own numbers and signs, so it gets them as they are written. */
export function wordsOf(text: string, language: Language = 'en'): Word[] {
  const places = placesOf(text.replace(sources, (found) => ' '.repeat(found.length)));
  const signs = language === 'fr' ? frenchSign : englishSign;
  const hasGreek = /[\p{Script=Greek}µ]/u.test(text);
  const leavesOut = unknown.test(text) && isMostlyLatin(text);
  const own = places.map(({ word }) => {
    if (signs.test(word)) return word;
    if (leavesOut && unknown.test(word) && !/\p{Script=Latin}/u.test(word)) return '';
    const said = spoken(word, language);
    return hasGreek ? withoutGreek(said) : said;
  });
  const said = language === 'fr' ? sayFrench(own) : sayWords(own);
  // A dot that stood behind a source belongs to the word before it. So does a mark that French puts a space before.
  places.forEach(({ word }, at) => {
    // "beau / belle" has a pause in between.
    if (at > 0 && word === '/' && /[\p{L}\p{N}]$/u.test(said[at - 1])) said[at - 1] += ',';
    if (at > 0 && /^[.!?;:…]+$/.test(word) && /[\p{L}\p{N}]$/u.test(said[at - 1])) said[at - 1] += word;
  });
  return places.map(({ index, word }, at) => ({
    from: index,
    to: index + word.length,
    // A row of dots in a table of contents is a short pause.
    say: said[at].replace(/\.{4,}$/, ','),
  }));
}
// These stand by themselves and are said.
const englishSign = /^%[.,;:!?)]*$|^[@≠=≈+&<>≤≥×÷±§]$/;
const frenchSign = /^[%€$£&+=°§][.,;:!?]*$/;
/** Numbers of footnotes and sources, such as [12], [3, 4] and [5–7]. */
const sources = /\[\d{1,3}(?:\s*[,–-]\s*\d{1,3})*\]/g;

/** Signs that only tell where a word may be cut. In the middle of one they make a voice stumble. */
const unseen = /[\u00ad\u200b-\u200f\u2060-\u2064\ufeff]/g;
/** Letters that no voice here knows. In a line of other letters they came out as made-up words. */
const unknown =
  /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Thai}\p{Script=Tibetan}]/u;
const isMostlyLatin = (text: string) => {
  const letters = text.match(/\p{L}/gu) ?? [];
  return letters.filter((letter) => /\p{Script=Latin}/u.test(letter)).length * 2 > letters.length;
};
const greek =
  'α alpha β beta γ gamma δ delta ε epsilon ζ zeta η eta θ theta κ kappa λ lambda μ mu µ micro ξ xi π pi ρ rho σ sigma τ tau φ phi χ chi ψ psi ω omega Δ delta Σ sigma Ω omega Π pi Φ phi Ψ psi Θ theta Λ lambda Γ gamma'.split(
    ' ',
  );
/** A Greek letter by itself is its name, and a Greek word is written in our letters. */
const withoutGreek = (word: string) =>
  word.replace(/\p{Script=Greek}+|µ/gu, (letters) => {
    const name = greek[greek.indexOf(letters) + 1];
    if (letters.length === 1 && greek.includes(letters)) return name;
    const plain = letters.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
    return [...plain].map((letter) => latin[letter] ?? '').join('');
  });
const latin: Record<string, string> = Object.fromEntries(
  'α a β v γ g δ d ε e ζ z η i θ th ι i κ k λ l μ m ν n ξ x ο o π p ρ r σ s ς s τ t υ y φ f χ h ψ ps ω o'
    .split(' ')
    .flatMap((one, at, all) => (at % 2 === 0 ? [[one, all[at + 1]]] : [])),
);

const doubled =
  /^(?:good|food|mood|cool|fool|soon|moon|too|zoom|room|boom|doom|look|boo|moo|woo|see|free|sleep|sweet|deep|need|eek|all|ball|call|fall|well|hell|tell|still|will|kill|miss|kiss|boss|off|hmm|mmm|mm|shh|brr|grr|zz|pff)/i;
/** How people shout and stammer, as in a comic: "Nooooo" is a long "no", and the voices made a "new" of it. */
function calmed(word: string, language: Language): string {
  // "N-no" sounded like "in no". "D-Day" and a "t-test" are names.
  const whole = word.replace(/^(["“«'(]*)(\p{L})-(?=\2)(?!day|test|tauri|town|tops?\b)(?:\2-)*/iu, '$1');
  if (!/(\p{L})\1\1/iu.test(whole)) return whole;
  // "XVIIIe" and "(III)" are numbers, "AAA" is a battery and "FFFA" stands for something.
  if (/(?<!\p{L})[IVXLCM]*III(?![a-hj-z]{3})/u.test(whole) || /^\P{L}*(\p{Lu})\1{2,3}\P{L}*$/u.test(whole))
    return whole;
  if (/^\P{L}*(?:www|IEEE|xxx)/iu.test(whole) || /^\P{L}*(?=\p{Lu}{3,5}\P{L}*$)[^AEIOUHMRSZ]{3}/u.test(whole))
    return whole;
  if (/^s{2,}h+/i.test(whole)) return whole.replace(/^s+h+/i, 'Shh');
  const twice = whole.replace(/(\p{L})\1{2,}/giu, '$1$1');
  if (language === 'en' && doubled.test(twice)) return twice;
  // "Litttle" is more often a slip than a shout.
  return whole
    .replace(/(?<=\p{L})([b-df-hj-np-tv-z])\1{2,}(?=\p{L})/giu, '$1$1')
    .replace(/(\p{L})\1{2,}/giu, '$1');
}

const longCode = { en: 'a long code', fr: 'un long code' };
/** A key or a picture that was copied as letters. Spelled out it took minutes. */
const coded = /[A-Za-z0-9+/=_-]{32,}/g;
const isCode = (text: string) =>
  (text.match(/[a-z][A-Z]|[A-Z]{2}[a-z]|\d[A-Za-z]/g) ?? []).length >= 8 && /\d/.test(text);

/** An address is read as its site, and marks that are only for the eye are left out. */
function spoken(word: string, language: Language): string {
  if (/^[\p{L}'’]+[.,;:!?]?$/u.test(word)) return calmed(word, language);
  const link = /^[(<["“]*(?:https?:\/\/|www\.)([^\s/?#)>\]]+)[^\s]*?([.,;:!?)]*)$/i.exec(word);
  if (link && language === 'fr')
    return `lien vers ${link[1].replace(/^www\./, '').replace(/\.(?=\p{L})/gu, ' point ')}${/[.,;:!?]/.exec(link[2])?.[0] ?? ''}`;
  if (link) return `link to ${link[1].replace(/^www\./, '')}${/[.,;:!?]/.exec(link[2])?.[0] ?? ''}`;
  // Nobody wants to hear forty letters and numbers.
  if (/^(?=.*\d)(?=.*[a-f])[\da-f-]{16,}[.,;:]?$/i.test(word)) return longCode[language];
  const readable =
    word.length < 32
      ? word
      : word.replace(coded, (found) => (isCode(found) ? ` ${longCode[language]} ` : found));
  if (readable !== word) return readable.trim().replace(/^\S*base64,?\s+/, '');
  const said = word
    .replace(unseen, '')
    .replace(/(?<=^|\d|\/)([mck]?m|ft|mi)([²³])/, (_, unit, power) => `${unit}^${power === '²' ? 2 : 3}`)
    .replace(/^(\(?\p{L})([²³])(?!\p{L})/u, (_, letter, power) => `${letter}^${power === '²' ? 2 : 3}`)
    // "w[oul]d" and "[T]he" in a quote.
    .replace(/(?<=\p{L})\[(\p{L}{1,4})\]|\[(\p{L})\](?=\p{L}{2})/gu, '$1$2')
    .replace(/(?<=\d)--(?=\d)/g, '–')
    .replace(/⁄/g, '/')
    .replace(/\[(?:[a-z]|note \d+)\]/g, '')
    .replace(/(?<=\p{L}[.,;:!?”"’)]*)[⁰¹²³⁴-⁹]+/gu, '')
    .replace(/^([CF])#/, '$1 sharp')
    .replace(/#(?!\d)/g, '')
    .replace(/\^(?!-?\d)|~(?!\d)/g, '')
    // A footnote, as in "word^12".
    .replace(/(?<=\p{L}{3}[.,;:]?)\^\d+/gu, '')
    // "snake_case" is two words.
    .replace(/(?<=[\p{L}\d])_(?=[\p{L}\d])/gu, ' ')
    .replace(/[*_`|<>•‣◦▪●■□→←↑↓✓✔]+/g, '')
    .replace(/\p{Extended_Pictographic}[\ufe0f\u200d]*/gu, '');
  if (/^[-–—]+$/.test(said)) return '—';
  return /[\p{L}\p{N}∞]/u.test(said) ? calmed(said, language) : '';
}

/** What the voice gets for a line, and the word that each place in it belongs to. */
export function speechOf(words: Word[], first = 0): { text: string; wordAt: (place: number) => number } {
  const starts: { at: number; word: number }[] = [];
  let text = '';
  words.forEach(({ say }, word) => {
    if (!say || word < first) return;
    // A dash by itself can't start a line.
    if (!text && say === '—') return;
    if (text) text += ' ';
    starts.push({ at: text.length, word });
    text += say;
  });
  return {
    text,
    wordAt: (place) => starts.findLast(({ at }) => at <= place)?.word ?? starts[0]?.word ?? first,
  };
}

const headRest = 0.45;
const paragraphRest = 0.3;
/** Between a word and what it means. */
const sideRest = 0.3;

const between = /\s(?:[—–=:→-]|->)\s/g;
/** "le chat — the cat" in a list of words: each side is a line of its own, in its own language. */
function sidesOf(sentence: string): { text: string; language: Language | null; isFirstSide?: boolean }[] {
  const marks = [...sentence.matchAll(between)];
  if (marks.length === 1) {
    const end = marks[0].index + marks[0][0].length;
    const sides = [sentence.slice(0, end).trim(), sentence.slice(end).trim()];
    const [first, second] = sides.map(sideOf);
    if (first && second && first !== second)
      return [
        { text: sides[0], language: first, isFirstSide: true },
        { text: sides[1], language: second },
      ];
  }
  return [{ text: sentence, language: null }];
}

/** All lines of some paragraphs. `prefix` keeps the IDs of two sections apart. */
export function linesOf(paragraphs: Paragraph[], prefix: string): Line[] {
  const usual = languageOf(paragraphs.map(({ text }) => text).join(' '));
  return paragraphs.flatMap(({ text, isHead }, number) => {
    const para = `${prefix}.${number}`;
    const sentences = sentencesOf(text).flatMap(sidesOf);
    let end = 0;
    return sentences.map(({ text: sentence, language: own, isFirstSide }, at) => {
      const language = own ?? languageOf(sentence, usual);
      const words = wordsOf(sentence, language);
      // The sign between the two sides is only for the eye.
      if (isFirstSide) words[words.length - 1].say = '';
      const start = text.indexOf(sentence, end);
      // A very long code is cut into many lines, and is named once.
      if (at > 0 && start === end && words[0]?.say === longCode[language]) words[0].say = '';
      end = start + sentence.length;
      return {
        // The letter where it starts, and not its number, so another way to cut sentences moves nothing.
        id: `${para}:${start}`,
        para,
        text: sentence,
        words,
        language,
        isHead,
        rest: isFirstSide ? sideRest : at < sentences.length - 1 ? 0 : isHead ? headRest : paragraphRest,
      };
    });
  });
}

/** The lines of something whose language is known, such as one side of a translation. */
export const linesIn = (text: string, language: Language, prefix: string): Line[] =>
  linesOf([{ text, isHead: false }], prefix).map((line) => ({
    ...line,
    language,
    words: wordsOf(line.text, language),
    rest: 0,
  }));
/** The letter of its paragraph where a line starts. */
export const startOf = ({ id }: Line): number => Number(id.slice(id.lastIndexOf(':') + 1));

const longestTitle = 60;

/** A name for a text: its heading, or how it begins. */
export function titleOf(paragraphs: Paragraph[]): string {
  const first = paragraphs[0];
  if (!first) return 'Untitled';
  const whole = first.isHead || first.text.length <= longestTitle ? first.text : sentencesOf(first.text)[0];
  if (whole.length <= longestTitle) return whole.replace(/[.,;:]$/, '');
  return `${whole.slice(0, longestTitle).replace(/\s+\S*$/, '')}…`;
}

/** About how long it takes to hear, in minutes. */
export const minutesOf = (letters: number): number => Math.max(1, Math.round(letters / 15 / 60));

/** The page or chapter a line is on, from its ID. */
export const partOf = ({ id }: Line): string | undefined => /^[^.:]+/.exec(id)?.[0];
/** All lines on the same page as this one. */
export function linesOnPage(lines: Line[], at: number): Line[] {
  const here = lines[at];
  return here ? lines.filter((line) => partOf(line) === partOf(here)) : [];
}

/** About how long a voice needs for a text. */
export const secondsOf = (text: string): number => 0.3 + text.length / 15;
/** Seconds until each line starts, and at the end how long all of them take. */
export function startsOf(lines: Line[]): number[] {
  const starts = [0];
  for (const { text, rest } of lines) starts.push(starts.at(-1)! + secondsOf(text) + rest);
  return starts;
}
