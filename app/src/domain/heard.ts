/**
 * Puts a text and a recording of it together: when each word is said. The recording was written down by a
 * recognizer, which gets some words wrong, or comes with subtitles. The text of the owner stays as it is, and only
 * takes the times.
 */

import type { Line, Paragraph } from './text';

/** A word that was heard, and its seconds in the recording. */
export type HeardWord = [text: string, from: number, to: number];
/** The recording of a section. `file` is its name in the folder of the pages. */
export type Recording = { file: string; seconds: number; words: HeardWord[] };
/** The part of a recording where a line is said, and when each of its words starts and ends. */
export type Heard = { file: string; from: number; to: number; starts: number[]; ends: number[] };

// ---- Which word is which

type Token = { text: string; at: number; part: number; parts: number };

/** The letters that count. An accent or a capital is no other word. */
const bare = (text: string) =>
  text.toLowerCase().replace(/œ/g, 'oe').replace(/æ/g, 'ae').normalize('NFD').replace(/\p{M}/gu, '');
/** "l'été" and "dit-il" can be written as one word or two. */
const tokensOf = (words: string[]): Token[] =>
  words.flatMap((word, at) => {
    const parts = bare(word).match(/[\p{L}\p{N}]+/gu) ?? [];
    return parts.map((text, part) => ({ text, at, part, parts: parts.length }));
  });

/** How alike two words are, from 0 to 1. */
function likeness(a: string, b: string): number {
  if (a === b) return 1;
  const longest = Math.max(a.length, b.length);
  if (longest < 3 || Math.abs(a.length - b.length) > longest / 2) return 0;
  let row = Array.from({ length: b.length + 1 }, (_, at) => at);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + Number(a[i - 1] !== b[j - 1]));
    row = next;
  }
  return 1 - row[b.length] / longest;
}
const alike = 0.6;

type Pair = { a: number; b: number; isSure: boolean };
type Range = { a: number; aEnd: number; b: number; bEnd: number };

/** A table larger than this takes too long on a phone. */
const largest = 1_500_000;

/** Rows of words that stand only once in both, in the same order. They cut a long text into short ones. */
function anchors(a: Token[], b: Token[], range: Range, length: number): { a: number; b: number }[] {
  const placesOf = (all: Token[], from: number, to: number) => {
    const places = new Map<string, number>();
    for (let at = from; at + length <= to; at++) {
      let key = '';
      for (let one = at; one < at + length; one++) key += `${all[one].text} `;
      places.set(key, places.has(key) ? -1 : at);
    }
    return places;
  };
  const others = placesOf(b, range.b, range.bEnd);
  const both: { a: number; b: number }[] = [];
  for (const [key, at] of placesOf(a, range.a, range.aEnd)) {
    const other = others.get(key);
    if (at >= 0 && other !== undefined && other >= 0) both.push({ a: at, b: other });
  }
  // The longest row that goes up on both sides.
  const ends: number[] = [];
  const before: number[] = [];
  both.forEach((one, at) => {
    let [low, high] = [0, ends.length];
    while (low < high) {
      const middle = (low + high) >> 1;
      if (both[ends[middle]].b < one.b) low = middle + 1;
      else high = middle;
    }
    before[at] = low > 0 ? ends[low - 1] : -1;
    ends[low] = at;
  });
  const found: { a: number; b: number }[] = [];
  for (let at = ends.at(-1) ?? -1; at >= 0; at = before[at]) found.push(both[at]);
  return found.reverse();
}

function match(a: Token[], b: Token[], range: Range, length: number, found: Pair[]): void {
  // What is the same at the start needs no table.
  while (range.a < range.aEnd && range.b < range.bEnd && a[range.a].text === b[range.b].text)
    found.push({ a: range.a++, b: range.b++, isSure: true });
  const [rows, columns] = [range.aEnd - range.a, range.bEnd - range.b];
  if (rows === 0 || columns === 0) return;
  if (length > 0 && (rows > 60 || columns > 60)) {
    const fixed = anchors(a, b, range, length);
    let [from, other] = [range.a, range.b];
    for (const one of fixed) {
      // The next one can overlap with this one.
      if (one.a < from || one.b < other) continue;
      match(a, b, { a: from, aEnd: one.a, b: other, bEnd: one.b }, length - 1, found);
      for (let at = 0; at < length; at++) found.push({ a: one.a + at, b: one.b + at, isSure: true });
      [from, other] = [one.a + length, one.b + length];
    }
    return match(a, b, { a: from, aEnd: range.aEnd, b: other, bEnd: range.bEnd }, length - 1, found);
  }
  if (rows * columns > largest) return;
  table(a, b, range, found);
}

/** The best way to lay two short rows of words beside each other. */
function table(a: Token[], b: Token[], { a: first, aEnd, b: other, bEnd }: Range, found: Pair[]): void {
  const [rows, columns] = [aEnd - first, bEnd - other];
  const wide = columns + 1;
  const score = new Float32Array((rows + 1) * wide);
  const way = new Uint8Array((rows + 1) * wide);
  const gap = -0.6;
  for (let i = 1; i <= rows; i++) [score[i * wide], way[i * wide]] = [i * gap, 1];
  for (let j = 1; j <= columns; j++) [score[j], way[j]] = [j * gap, 2];
  for (let i = 1; i <= rows; i++) {
    for (let j = 1; j <= columns; j++) {
      const same = likeness(a[first + i - 1].text, b[other + j - 1].text);
      const beside = score[(i - 1) * wide + j - 1] + (same >= alike ? same * 2 : -1);
      const up = score[(i - 1) * wide + j] + gap;
      const left = score[i * wide + j - 1] + gap;
      const best = Math.max(beside, up, left);
      score[i * wide + j] = best;
      way[i * wide + j] = best === beside ? 0 : best === up ? 1 : 2;
    }
  }
  const pairs: Pair[] = [];
  for (let [i, j] = [rows, columns]; i > 0 || j > 0;) {
    const step = way[i * wide + j];
    if (step === 0) {
      const [one, two] = [first + i - 1, other + j - 1];
      pairs.push({ a: one, b: two, isSure: likeness(a[one].text, b[two].text) >= alike });
    }
    if (step !== 2) i -= 1;
    if (step !== 1) j -= 1;
  }
  found.push(...pairs.reverse());
}

// ---- When each line is said

/** A break longer than this, such as music, is cut short. Nobody wants to look at a text that stands still. */
const longestBreak = 5;
const keptBreak = 1.5;
/** A line starts this much before its first word, or its first sound is cut off. */
const breath = 0.12;
/** People say about this many letters a second. */
const letters = 15;
/** With fewer of its words heard than this, a line counts as not said. */
const enough = 0.4;

type Times = { from: number; to: number } | null;

/**
 * The lines with their place in the recording. What isn't said in it, such as a heading or the name of who speaks,
 * is skipped, and stays in view.
 */
export function withHeard(lines: Line[], { file, seconds, words: heard }: Recording): Line[] {
  const written = lines.flatMap((line, number) =>
    line.words.map(({ from, to }, word) => ({ number, word, text: line.text.slice(from, to) })),
  );
  const a = tokensOf(written.map(({ text }) => text));
  const b = tokensOf(heard.map(([text]) => text));
  const pairs: Pair[] = [];
  match(a, b, { a: 0, aEnd: a.length, b: 0, bEnd: b.length }, 3, pairs);

  const times: Times[][] = lines.map(({ words }) => words.map(() => null));
  const [known, all] = [lines.map(() => 0), lines.map(() => 0)];
  a.forEach(({ at }) => (all[written[at].number] += 1));
  const firstHeard = lines.map(() => Infinity);
  const lastHeard = lines.map(() => -1);
  for (const pair of pairs) {
    const [token, other] = [a[pair.a], b[pair.b]];
    const { number, word } = written[token.at];
    if (pair.isSure) known[number] += 1;
    const [, from, to] = heard[other.at];
    const share = (to - from) / other.parts;
    const own = { from: from + share * other.part, to: from + share * (other.part + 1) };
    const old = times[number][word];
    times[number][word] = old ? { from: Math.min(old.from, own.from), to: Math.max(old.to, own.to) } : own;
    if (!pair.isSure) continue;
    firstHeard[number] = Math.min(firstHeard[number], pair.b);
    lastHeard[number] = Math.max(lastHeard[number], pair.b);
  }

  const isSaid = lines.map((_, number) => all[number] > 0 && known[number] / all[number] >= enough);
  // A line that the recognizer got wrong still has about as many words in its place.
  for (let number = 0; number < lines.length; number++) {
    if (isSaid[number]) continue;
    let end = number;
    while (end + 1 < lines.length && !isSaid[end + 1]) end += 1;
    const first = number > 0 ? lastHeard[number - 1] + 1 : 0;
    const last = end + 1 < lines.length ? firstHeard[end + 1] : b.length;
    const wanted = all.slice(number, end + 1).reduce((sum, count) => sum + count, 0);
    const there = last - first;
    // At the edges anything can stand, such as a greeting, so more of it has to fit.
    const isInside = number > 0 && end + 1 < lines.length;
    // A recognizer can also leave out most of a sentence. Then the time it took tells that it was said. A heading is
    // too short for that: a usual break is as long.
    const usual = lines.slice(number, end + 1).reduce((sum, { text }) => sum + text.length, 0) / letters;
    const took = isInside ? heard[b[last].at][1] - heard[b[first - 1].at][2] : 0;
    const isHeardInPart = usual > 3 && there >= 2 && took >= usual * 0.6 && took <= usual * 2;
    const fits = wanted > 0 && ((there >= wanted * 0.5 && there <= wanted * 2) || isHeardInPart);
    for (let one = number; one <= end; one++) {
      isSaid[one] = fits && all[one] > 0 && (isInside || known[one] / all[one] >= enough / 2);
      if (!isSaid[one]) times[one].fill(null);
    }
    number = end;
  }

  const said = lines.flatMap((_, number) => (isSaid[number] ? [number] : []));
  fill(lines, said, times, seconds);
  const placeOf = new Map(said.map((number, at) => [number, at]));
  return lines.map((line, number) => {
    if (!isSaid[number])
      return {
        ...line,
        words: line.words.map((word) => ({ ...word, say: '' })),
        rest: 0,
        isSkipped: true,
      };
    const at = placeOf.get(number)!;
    const [own, before, after] = [number, said[at - 1], said[at + 1]].map((one) => times[one] as Range2[]);
    const end = own.at(-1)!.to;
    const from = before ? cutBetween(before.at(-1)!.to, own[0].from).next : Math.max(0, own[0].from - breath);
    const to = after ? cutBetween(end, after[0].from).end : Math.min(seconds, end + keptBreak);
    const heard: Heard = {
      file,
      from: round(from),
      to: round(Math.max(to, from)),
      starts: own.map((one) => round(one.from)),
      ends: own.map((one) => round(one.to)),
    };
    // The recording has its own breaks.
    return { ...line, rest: 0, heard };
  });
}
type Range2 = { from: number; to: number };
const round = (seconds: number) => Math.round(seconds * 1000) / 1000;

/** Where one line ends and the next begins. Without a long break nothing is left out between them. */
function cutBetween(end: number, start: number): { end: number; next: number } {
  if (start - end > longestBreak) return { end: end + keptBreak, next: start - keptBreak / 3 };
  const cut = Math.max(end, start - breath);
  const middle = start > end ? cut : (start + end) / 2;
  return { end: middle, next: middle };
}

/** Gives every word of the lines that are said a time. One that wasn't heard gets its share of what is between. */
function fill(lines: Line[], said: number[], times: Times[][], seconds: number): void {
  const all = said.flatMap((number) =>
    lines[number].words.map((word, at) => ({ number, at, size: word.to - word.from + 1 })),
  );
  // Never back in time, also when a word was taken for one further on.
  let last = 0;
  for (const { number, at } of all) {
    const own = times[number][at];
    if (!own) continue;
    if (own.from < last) times[number][at] = null;
    else last = own.from;
  }
  for (let first = 0; first < all.length; first++) {
    if (times[all[first].number][all[first].at]) continue;
    let end = first;
    while (end + 1 < all.length && !times[all[end + 1].number][all[end + 1].at]) end += 1;
    const sizes = all.slice(first, end + 1).map(({ size }) => size);
    const size = sizes.reduce((sum, one) => sum + one, 0);
    const before = first > 0 ? times[all[first - 1].number][all[first - 1].at]! : null;
    const after = end + 1 < all.length ? times[all[end + 1].number][all[end + 1].at]! : null;
    const usual = size / letters;
    const from = before ? before.to : Math.max(0, (after?.from ?? usual) - usual);
    const to = Math.max(from, after ? after.from : Math.min(seconds, from + usual));
    // What is longer than these words need is a break. It stands between two lines, or else after the words.
    const room = Math.min(to - from, usual * 1.5);
    const isBreak = (at: number) => at > 0 && at < all.length && all[at].number !== all[at - 1].number;
    const breaks = sizes.flatMap((_, at) => (isBreak(first + at) ? [first + at] : []));
    if (isBreak(end + 1)) breaks.push(end + 1);
    const pause = breaks.length > 0 ? (to - from - room) / breaks.length : 0;
    let gone = 0;
    let waited = 0;
    for (let at = first; at <= end; at++) {
      if (breaks.includes(at)) waited += pause;
      const start = from + waited + (room * gone) / size;
      gone += sizes[at - first];
      times[all[at].number][all[at].at] = { from: start, to: from + waited + (room * gone) / size };
    }
    first = end;
  }
}

/** How much of a text is said in the recording, from 0 to 1. */
export function shareSaid(lines: Line[]): number {
  const size = (all: Line[]) => all.reduce((sum, { text }) => sum + text.length, 0);
  return size(lines.filter(({ heard }) => heard)) / Math.max(1, size(lines));
}

/** Only these words of a line, from `first` to `last`. */
export const partHeard = (heard: Heard, first: number, last: number): Heard => ({
  ...heard,
  from: Math.max(heard.from, heard.starts[first] - breath / 2),
  to: last >= heard.ends.length - 1 ? Math.min(heard.to, heard.ends[last] + 0.35) : heard.ends[last] + 0.06,
});

// ---- A text from what was heard

const endsSentence = /[.!?…]["”’»)]*$/;

/** What was written down, in paragraphs. A new one starts after a pause. */
export function paragraphsHeard(words: HeardWord[]): Paragraph[] {
  const found: string[][] = [[]];
  let size = 0;
  words.forEach(([text, from], at) => {
    const last = words[at - 1];
    const rest = last ? from - last[2] : 0;
    const isEnd = !!last && endsSentence.test(last[0]);
    if (last && ((isEnd && (rest > 1.2 || size > 500)) || rest > 3)) {
      found.push([]);
      size = 0;
    }
    found.at(-1)!.push(text);
    size += text.length + 1;
  });
  return found.filter(({ length }) => length > 0).map((all) => ({ text: all.join(' '), isHead: false }));
}

// ---- Subtitles

const clock = String.raw`(?:(\d{1,2}):)?(\d{1,2}):(\d{2})(?:[.,](\d{1,3}))?`;
const cueLine = new RegExp(String.raw`^\s*${clock}\s*-->\s*${clock}`);
const startLine = new RegExp(String.raw`^\s*[[(]?${clock}[\])]?(?:\s+(.*))?$`);
const secondsIn = ([hours, minutes, seconds, parts]: (string | undefined)[]) =>
  Number(hours ?? 0) * 3600 + Number(minutes) * 60 + Number(seconds) + Number(`0.${parts ?? 0}`);

type Cue = { from: number; to: number; text: string };

/**
 * The words of subtitles (SRT or VTT), or of a text that has the time in front of its lines, as YouTube shows it.
 * Null for any other text.
 */
export function timedWords(text: string): HeardWord[] | null {
  const rows = text.replace(/^\ufeff/, '').split(/\r\n?|\n/);
  const cues = rows.some((row) => cueLine.test(row)) ? cuesIn(rows) : startsIn(rows);
  if (!cues) return null;
  const words = cues.flatMap(({ from, to, text: said }): HeardWord[] => {
    const all = said.split(/\s+/).filter(Boolean);
    const size = all.reduce((sum, word) => sum + word.length + 1, 0);
    // A line that stays long in view isn't said that slowly.
    const room = Math.min(to - from, (size / letters) * 1.6);
    let gone = 0;
    return all.map((word) => {
      const start = from + (room * gone) / size;
      gone += word.length + 1;
      return [word, round(start), round(from + (room * gone) / size)];
    });
  });
  return words.length > 0 ? words : null;
}

const plain = (row: string) =>
  row
    .replace(/<[^>]*>|\{\\[^}]*\}/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    // "[Musique]" isn't said, and neither is the dash of who speaks.
    .replace(/\[[^\]]*\]|♪/g, '')
    .replace(/^\s*[-–—]\s*/, '')
    .trim();

function cuesIn(rows: string[]): Cue[] {
  const cues: (Cue & { rows: string[] })[] = [];
  let open: (typeof cues)[number] | null = null;
  for (const row of rows) {
    const times = cueLine.exec(row);
    if (times) {
      open = { from: secondsIn(times.slice(1, 5)), to: secondsIn(times.slice(5, 9)), text: '', rows: [] };
      cues.push(open);
    } else if (!row.trim()) open = null;
    else if (open && plain(row)) open.rows.push(plain(row));
  }
  // YouTube's own subtitles roll: each shows the line before it once more.
  return cues.flatMap((cue, at) => {
    const before = cues[at - 1];
    const isNear = !!before && cue.from - before.to < 0.5;
    const own = isNear ? cue.rows.filter((row) => !before.rows.includes(row)) : cue.rows;
    const end = Math.max(cue.from, Math.min(cue.to, cues[at + 1]?.from ?? cue.to));
    return own.length > 0 ? [{ from: cue.from, to: end, text: own.join(' ') }] : [];
  });
}

function startsIn(rows: string[]): Cue[] | null {
  const cues: Cue[] = [];
  for (const row of rows) {
    const start = startLine.exec(row);
    if (start) cues.push({ from: secondsIn(start.slice(1, 5)), to: 0, text: plain(start[5] ?? '') });
    else if (cues.length > 0) cues.at(-1)!.text = `${cues.at(-1)!.text} ${plain(row)}`.trim();
  }
  const isRising = cues.every(({ from }, at) => at === 0 || from >= cues[at - 1].from);
  // One time by itself can be the hour of a train.
  if (cues.length < 3 || !isRising) return null;
  return cues
    .map((cue, at) => ({ ...cue, to: cues[at + 1]?.from ?? cue.from + cue.text.length / letters }))
    .filter(({ text }) => text);
}

// ---- The owner's own voice

/** The sound is looked at in parts of this many seconds. */
const partLength = 0.02;
/**
 * Where someone speaks in 16-bit samples, in seconds, so the quiet before and after it isn't played. Null when nobody does.
 */
export function spokenPart(sound: Uint8Array, rate: number): { from: number; to: number } | null {
  const view = new DataView(sound.buffer, sound.byteOffset, sound.byteLength);
  const size = Math.round(rate * partLength);
  const loud: number[] = [];
  for (let at = 0; (at + size) * 2 <= sound.byteLength; at += size) {
    let sum = 0;
    for (let one = at; one < at + size; one++) sum += view.getInt16(one * 2, true) ** 2;
    loud.push(Math.sqrt(sum / size));
  }
  const sorted = [...loud].sort((a, b) => a - b);
  const [quiet, most] = [
    sorted[Math.floor(sorted.length * 0.1)] ?? 0,
    sorted[Math.floor(sorted.length * 0.97)] ?? 0,
  ];
  // Only the room, or a microphone that is covered.
  if (most < 120) return null;
  const edge = Math.min(most * 0.3, Math.max(most * 0.08, quiet * 2.5));
  // A click is shorter than a word.
  const isSpeech = (at: number) => [0, 1, 2].every((next) => loud[at + next] > edge);
  const first = loud.findIndex((_, at) => isSpeech(at));
  const last = loud.findLastIndex((_, at) => isSpeech(at));
  if (first < 0) return null;
  return {
    from: round(Math.max(0, first * partLength - 0.15)),
    to: round(Math.min(sound.byteLength / 2 / rate, (last + 3) * partLength + 0.25)),
  };
}
