/**
 * What is open and what comes in. Everything that is pasted, shared or picked goes through here, is kept,
 * and is read at once. Pages of the app only ask it and show it.
 */

import { getStringAsync } from 'expo-clipboard';
import { randomUUID } from 'expo-crypto';

import {
  addressIn,
  findPlace,
  placeAt,
  sectionLines,
  type Doc,
  type PasteMode,
  type Section,
} from '@/domain/doc';
import { Listeners } from '@/domain/listeners';
import { articleIn, bookIn, wordFileIn } from '@/domain/markup';
import {
  isPlain,
  missingPage,
  PageLiner,
  readingOf,
  type Page,
  type PageLine,
  type Reading,
} from '@/domain/pages';
import { linesOf, minutesOf, paragraphsOf, titleOf, type Line, type Paragraph } from '@/domain/text';
import { bytesOf } from '@/files/bytes';
import { keepFile, keepText, keptFile } from '@/files/keep';
import { pageReader } from '@/files/page-reader';
import type { OpenedPages } from '@/files/page-reader.types';
import { dropFolder, folderOf } from '@/files/pictures';
import { takeShared } from '@/files/shared';
import { library } from '@/storage/library';
import { lockScreen } from '@/voice/lock-screen';
import { Narrator, skipLengths, type Choice } from '@/voice/narrator';
import { kokoro } from '@/voice/on-phone/kokoro';
import { getPack, packState, removePack } from '@/voice/on-phone/packs';
import { phonon } from '@/voice/on-phone/phonon';
import { pokka } from '@/voice/on-phone/pokka';
import {
  firstFavorites,
  firstFrench,
  firstSpeaker,
  isFrench,
  speakerOf,
  speakers,
  type PackId,
  type Speaker,
} from '@/voice/on-phone/speakers';
import { nobody } from '@/voice/source';
import { engines } from '@/voice/on-phone/engine';
import { Pc, PcKey, pcLinkIn, type PcAnswer, type PcLink } from '@/voice/pc';

export type OpenPage = { page: Page; reading: Reading };
export type Desk = {
  /** False until the settings and the list are read. */
  isReady: boolean;
  recent: Doc[];
  doc: Doc | null;
  sections: Section[];
  pages: OpenPage[];
  lines: Line[] | PageLine[];
  /** The page whose columns are being picked, or null. */
  picking: number | null;
  /** What is being fetched or opened, in words. */
  busy: string | null;
  /** Something to tell, with Undo when that is possible. */
  note: { text: string; undo?: () => void } | null;
  pasteMode: PasteMode;
  voice: { from: PackId | 'pc' | 'phone'; id: string };
  /** The voice for what is written in French. */
  french: string;
  /** The voices with a star, as `kokoro/heart` or `pc/heart`. */
  favorites: string[];
  textSize: number;
  /** Seconds of the two arrows. */
  skip: number;
  /** The screen stays on while something is read. */
  isAwake: boolean;
  /** Where it was before a tap on another word, for a while. */
  before: { line: number; word: number } | null;
  /** The name of a theme, or `auto` to follow the iPhone. */
  theme: string;
  pc: { link: PcLink; answer: PcAnswer | null; state: 'looking' | 'here' | 'gone' | 'key' } | null;
};

export const textSizes = [15, 17, 20, 24, 29] as const;
export const narrator = new Narrator();

let desk: Desk = {
  isReady: false,
  recent: [],
  doc: null,
  sections: [],
  pages: [],
  lines: [],
  picking: null,
  busy: null,
  note: null,
  pasteMode: 'new',
  voice: { from: 'phone', id: '' },
  french: firstFrench.id,
  favorites: firstFavorites,
  textSize: 1,
  skip: skipLengths[0],
  isAwake: false,
  before: null,
  theme: 'auto',
  pc: null,
};
const listeners = new Listeners();
export const subscribeDesk = listeners.add;
export const getDesk = () => desk;
function set(change: Partial<Desk>) {
  desk = { ...desk, ...change };
  listeners.tell();
}

/** Which page of the app should show. The layout goes there, as soon as it can. */
let wanted: '/read' | '/voices' | null = null;
const openers = new Listeners();
export const onWanted = openers.add;
export function takeWanted() {
  const page = wanted;
  wanted = null;
  return page;
}
function show(page: '/read' | '/voices') {
  wanted = page;
  openers.tell();
}

let noteTimer: ReturnType<typeof setTimeout> | undefined;
export function tell(text: string | null, undo?: () => void) {
  clearTimeout(noteTimer);
  set({ note: text === null ? null : { text, undo } });
  if (text) noteTimer = setTimeout(() => set({ note: null }), undo ? 7000 : 4500);
}

const refresh = async () => set({ recent: await library.recent() });

/** Changes with everything that is opened, so a slow file never lands in something else. */
let turn = 0;

// ---- Start

let starting: Promise<void> | null = null;
export const start = () => (starting ??= begin());

async function begin() {
  const [saved, recent] = await Promise.all([library.settings(), library.recent()]);
  const link = read<PcLink>(saved.pc);
  const pc = link ? new Pc(link) : null;
  source = pc;
  set({
    isReady: true,
    recent,
    pasteMode: saved.pasteMode === 'add' ? 'add' : 'new',
    voice: read<Desk['voice']>(saved.voice) ?? desk.voice,
    french: saved.french ?? firstFrench.id,
    favorites: read<string[]>(saved.favorites) ?? desk.favorites,
    textSize: Math.min(textSizes.length - 1, Number(saved.textSize ?? 1)),
    skip: skipLengths.find((one) => one === Number(saved.skip)) ?? skipLengths[0],
    isAwake: saved.awake === 'on',
    theme: saved.theme ?? 'auto',
    pc: link && { link, answer: null, state: 'looking' },
  });
  narrator.setSpeed(Number(saved.speed) || 1);
  narrator.setSkip(desk.skip);
  applyVoice();
  sourceOf(desk.voice.from)
    ?.prepare(desk.voice.id)
    .catch(() => undefined);
  void lookForPc();
  library.sweep().then(
    (old) => old.forEach(dropFolder),
    () => undefined,
  );
}

function read<T>(saved: string | undefined): T | null {
  try {
    return saved ? (JSON.parse(saved) as T) : null;
  } catch {
    return null;
  }
}

// ---- Voices

let source: Pc | null = null;

const onPhone = { kokoro, phonon, pokka };
const sourceOf = (from: Desk['voice']['from']) =>
  from === 'phone' ? null : from === 'pc' ? source : onPhone[from];

function applyVoice() {
  const { from, id } = desk.voice;
  const voices: Choice['voices'] = [];
  // A PC that is known to be gone isn't waited for.
  const isPcThere = desk.pc?.state !== 'gone' && desk.pc?.state !== 'key';
  if (from === 'pc' && source && isPcThere) voices.push({ source, voice: id });
  const isReady = (one: PackId) => packState(one).kind === 'ready';
  if (from !== 'phone' && from !== 'pc' && isReady(from)) voices.push({ source: onPhone[from], voice: id });
  if (from !== 'phone') {
    // Another downloaded voice steps in, of the same group if there is one.
    const group =
      from === 'pc' ? desk.pc?.answer?.voices.find((one) => one.id === id)?.group : speakerOf(id)?.group;
    const others = speakers.filter((one) => !isFrench(one) && one.from !== from && isReady(one.from));
    const other = others.find((one) => one.group === group) ?? others[0];
    if (other) voices.push({ source: onPhone[other.from], voice: other.id });
  }
  const reader = speakerOf(desk.french);
  const french = reader && isReady(reader.from) ? { source: onPhone[reader.from], voice: reader.id } : null;
  // With the iPhone's own voice for English, French lines can still have the better one.
  if (french && voices.length === 0) voices.push({ source: nobody, voice: '' });
  narrator.choose({ voices, phoneVoice: from === 'phone' ? id || null : null, french });
  // What isn't used gives its memory back. One that steps in opens by itself.
  for (const pack of Object.keys(onPhone) as PackId[])
    if (pack !== from && !(french && pack === reader?.from))
      void engines[pack]?.rest().catch(() => undefined);
}

/** Picks a voice on the iPhone. The first time it fetches it, and what reads now goes on until it is there. */
export async function pickSpeaker({ from, id }: Speaker = firstSpeaker): Promise<void> {
  waiting = id;
  if (packState(from).kind !== 'ready' && !(await getPack(from))) return;
  // Someone may have picked another one meanwhile.
  if (waiting !== id) applyVoice();
  else if (isFrench(speakerOf(id)!)) pickFrench(id);
  else pickVoice({ from, id });
}
let waiting: string | null = null;

/** Gives a voice a star, or takes it away. */
export function turnFavorite(name: string) {
  const favorites = desk.favorites.includes(name)
    ? desk.favorites.filter((one) => one !== name)
    : [...desk.favorites, name];
  set({ favorites });
  void library.setSetting('favorites', JSON.stringify(favorites));
}

function pickFrench(french: string) {
  set({ french });
  void library.setSetting('french', french);
  applyVoice();
  if (narrator.now.status !== 'playing') sayExample(frenchExample);
}

export function dropPack(pack: PackId) {
  removePack(pack);
  if (desk.voice.from !== pack) return applyVoice();
  const other = speakers.find((one) => !isFrench(one) && packState(one.from).kind === 'ready');
  pickVoice(other ? { from: other.from, id: other.id } : { from: 'phone', id: '' }, false);
}

export async function lookForPc(): Promise<void> {
  const mine = source;
  if (!mine || !desk.pc) return;
  const found = await mine.hello().then(
    (answer) => ({ answer, state: 'here' as const }),
    (error) => ({
      answer: desk.pc?.answer ?? null,
      state: error instanceof PcKey ? ('key' as const) : ('gone' as const),
    }),
  );
  if (mine !== source || !desk.pc) return;
  set({ pc: { ...desk.pc, ...found } });
  // What is being read isn't torn away from the voice it has.
  if (narrator.now.status !== 'playing') applyVoice();
}

/** From the code on the PC's screen. */
export async function connectPc(text: string): Promise<boolean> {
  const link = pcLinkIn(text);
  if (!link) return false;
  await start();
  source = new Pc(link);
  set({ pc: { link, answer: null, state: 'looking' } });
  await library.setSetting('pc', JSON.stringify(link));
  show('/voices');
  await lookForPc();
  const { answer } = desk.pc ?? {};
  if (answer && desk.voice.from === 'phone')
    pickVoice({ from: 'pc', id: answer.voice ?? answer.voices[0].id }, false);
  return true;
}

export function forgetPc() {
  source = null;
  set({ pc: null });
  void library.setSetting('pc', '');
  if (desk.voice.from === 'pc') pickVoice({ from: 'phone', id: '' }, false);
}

const example = 'The path behind the church ends at the bakery, and the back door opens at four.';
const frenchExample =
  'Le chemin derrière l’église mène à la boulangerie, et la porte du fond ouvre à quatre heures.';
const sayExample = (text: string) => narrator.preview(linesOf([{ text, isHead: false }], 'example')[0]);

export function pickVoice(voice: Desk['voice'], isHeard = true) {
  set({ voice });
  void library.setSetting('voice', JSON.stringify(voice));
  waiting = voice.id;
  sourceOf(voice.from)
    ?.prepare(voice.id)
    .catch(() => undefined);
  applyVoice();
  if (isHeard && narrator.now.status !== 'playing') {
    sayExample(example);
  }
}

export function setSpeed(speed: number) {
  narrator.setSpeed(speed);
  void library.setSetting('speed', String(speed));
}
export function setSkip(skip: number) {
  set({ skip });
  narrator.setSkip(skip);
  void library.setSetting('skip', String(skip));
}
export function setAwake(isAwake: boolean) {
  set({ isAwake });
  void library.setSetting('awake', isAwake ? 'on' : 'off');
}
export function setPasteMode(pasteMode: PasteMode) {
  set({ pasteMode });
  void library.setSetting('pasteMode', pasteMode);
}
export function setTheme(theme: string) {
  set({ theme });
  void library.setSetting('theme', theme);
}
export function setTextSize(textSize: number) {
  set({ textSize });
  void library.setSetting('textSize', String(textSize));
}

// ---- Where the voice is, kept for the next time

let saved = '';
function keepPlace() {
  const { doc, lines } = desk;
  const { line, word, status } = narrator.now;
  if (!doc || !lines[line] || status === 'idle') return;
  const place = placeAt(lines[line], word);
  // Each line is enough while it reads. The word counts once it stops.
  const key = `${doc.id} ${place.line} ${status === 'playing' ? '' : word}`;
  if (key === saved) return;
  saved = key;
  const done = status === 'finished' ? 1 : line / lines.length;
  library.setPlace(doc.id, place, done).catch(() => undefined);
}
narrator.subscribe(keepPlace);

const backShown = 30_000;
let backTimer: ReturnType<typeof setTimeout> | undefined;
function setBefore(before: Desk['before']) {
  clearTimeout(backTimer);
  if (before !== desk.before) set({ before });
  if (before) backTimer = setTimeout(() => set({ before: null }), backShown);
}
/** Goes to a word that was tapped. The way back stays for half a minute, for a tap that wasn't meant. */
export function jumpTo(line: number, word = 0) {
  const { line: was, word: from, status } = narrator.now;
  // After several taps in a row, the place before the first one is still the one that counts.
  if (status === 'playing' || status === 'paused') setBefore(desk.before ?? { line: was, word: from });
  narrator.playFrom(line, word);
}
export function jumpBack() {
  const { before } = desk;
  setBefore(null);
  if (before) narrator.playFrom(before.line, before.word);
}

// ---- Coming in

/** Text from the clipboard or from another app. An address by itself is fetched. */
export async function takeText(text: string, title?: string): Promise<void> {
  await start();
  const address = addressIn(text);
  if (address) return takeAddress(address);
  const paragraphs = paragraphsOf(text);
  if (paragraphs.length === 0) return tell('There is no text to read in that.');
  await takeParagraphs([paragraphs], title, false, { text, ending: 'txt' });
}

/** The file or the text that something was taken from. */
type Origin = { ending: string } & ({ file: string } | { text: string });
function keepOrigin(doc: string, section: string, origin: Origin) {
  const name = `${section}.${origin.ending}`;
  try {
    if ('file' in origin) keepFile(origin.file, folderOf(doc), name);
    else keepText(origin.text, folderOf(doc), name);
  } catch {
    // The text itself is in the library, so this can be missed.
  }
}

/** Text goes in something new, or in the last text as the next section. */
async function takeParagraphs(
  chapters: Paragraph[][],
  title: string | undefined,
  isOwn: boolean,
  origin: Origin,
): Promise<void> {
  const sections: Section[] = chapters.map((paragraphs) => ({
    id: newId(),
    title: titleOf(paragraphs),
    paragraphs,
  }));
  const target = desk.pasteMode === 'add' && !isOwn ? addTarget(desk) : null;
  const isFull = target ? await addTo(target, sections) : false;
  if (isFull) return keepOrigin(target!.id, sections[0].id, origin);
  turn += 1;
  const letters = sections.flatMap((one) => one.paragraphs).reduce((sum, { text }) => sum + text.length, 0);
  const doc: Doc = {
    id: randomUUID(),
    kind: 'text',
    title: title || sections[0].title,
    at: Date.now(),
    place: null,
    done: 0,
    minutes: minutesOf(letters),
    total: 0,
    source: null,
  };
  const lines = sections.flatMap(sectionLines);
  // It is read before it is saved, so nothing waits for the storage.
  set({ doc, sections, pages: [], lines, picking: null, busy: null, before: null });
  narrator.open(lines, doc.title);
  narrator.play();
  show('/read');
  await library.addDoc(doc);
  for (const section of sections) await library.addSection(doc.id, section);
  keepOrigin(doc.id, sections[0].id, origin);
  await refresh();
}

const newId = () => randomUUID().slice(0, 8);

/** The text that a paste is added to: the one that is open, or the last one. */
export const addTarget = ({ doc, recent }: Desk): Doc | null =>
  doc?.kind === 'text' ? doc : (recent.find(({ kind }) => kind === 'text') ?? null);

async function addTo(target: Doc, added: Section[]): Promise<boolean> {
  if (desk.doc?.id !== target.id && !(await openDoc(target.id, false))) return false;
  const first = desk.lines.length;
  const sections = [...desk.sections, ...added];
  const lines = sections.flatMap(sectionLines);
  const wasPlaying = narrator.now.status === 'playing';
  const minutes = minutesOf(lines.reduce((sum, { text }) => sum + text.length, 0));
  set({ sections, lines, doc: { ...desk.doc!, minutes } });
  narrator.extend(lines);
  // What is being heard goes on, and the new section waits for its turn.
  if (!wasPlaying) narrator.playFrom(first);
  show('/read');
  const undo = () => added.forEach(({ id }) => void removeSection(id));
  tell(`Added as section ${sections.length}`, undo);
  for (const section of added) await library.addSection(target.id, section);
  await library.setMinutes(target.id, minutes);
  await library.touch(target.id);
  await refresh();
  return true;
}

export async function removeSection(id: string): Promise<void> {
  const { doc } = desk;
  const sections = desk.sections.filter((section) => section.id !== id);
  if (!doc || sections.length === 0 || sections.length === desk.sections.length) return;
  const lines = sections.flatMap(sectionLines);
  set({ sections, lines, before: null });
  narrator.replace(lines);
  await library.removeSection(doc.id, id);
}

const longestFetch = 20_000;
const largestPage = 8_000_000;

export async function takeAddress(address: string): Promise<void> {
  await start();
  const mine = ++turn;
  set({ busy: 'Getting the page…' });
  const over = new AbortController();
  const timer = setTimeout(() => over.abort(), longestFetch);
  try {
    const answer = await fetch(address, {
      signal: over.signal,
      headers: { Accept: 'text/html,application/pdf,*/*' },
    });
    if (!answer.ok) throw new Error('no page');
    if (/pdf/.test(answer.headers.get('Content-Type') ?? '')) {
      if (mine === turn) tell('That link is a PDF. Open it in Safari, and share it from there.');
      return;
    }
    const html = await answer.text();
    if (mine !== turn) return;
    const isPlainText = /text\/plain/.test(answer.headers.get('Content-Type') ?? '');
    const { title, paragraphs } = isPlainText
      ? { title: '', paragraphs: paragraphsOf(html) }
      : articleIn(html.slice(0, largestPage));
    if (paragraphs.length === 0) return tell('There is no text to read on that page.');
    await takeParagraphs([paragraphs], title, false, { text: html, ending: isPlainText ? 'txt' : 'html' });
  } catch {
    if (mine === turn) tell('That page didn’t open. Copy its text and paste that.');
  } finally {
    clearTimeout(timer);
    if (mine === turn) set({ busy: null });
  }
}

const endingOf = (name: string) => /\.([a-z0-9]+)$/i.exec(name)?.[1].toLowerCase() ?? '';
const nameOnly = (name: string) =>
  decodeURIComponent(name)
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[_]+/g, ' ')
    .trim();

/** A file or a photo. It always gets a place of its own in Recent. */
export async function takeFile(file: string, name: string, type = ''): Promise<void> {
  await start();
  const mine = ++turn;
  const ending = endingOf(name) || endingOf(file.split('?')[0]);
  set({ busy: 'Opening it…' });
  try {
    if (ending === 'pdf' || /pdf/.test(type)) return await takePages(file, name, true, mine);
    if (/^image\//.test(type) || /^(jpe?g|png|heic|heif|webp|gif|tiff?)$/.test(ending)) {
      return await takePages(file, name, false, mine);
    }
    if (ending === 'doc' || ending === 'pages' || ending === 'rtf') {
      return tell('This kind of file can’t be read yet. Save it as PDF or DOCX first.');
    }
    const bytes = await bytesOf(file);
    if (mine !== turn) return;
    const origin = { file, ending: ending || 'txt' };
    if (ending === 'docx')
      return await takeParagraphs(some([wordFileIn(bytes)]), nameOnly(name), true, origin);
    if (ending === 'epub') {
      const { title, chapters } = bookIn(bytes);
      return await takeParagraphs(some(chapters), title || nameOnly(name), true, origin);
    }
    const text = new TextDecoder().decode(bytes);
    if (/^x?html?$/.test(ending)) {
      const { title, paragraphs } = articleIn(text);
      return await takeParagraphs(some([paragraphs]), title || nameOnly(name), true, origin);
    }
    await takeParagraphs(some([paragraphsOf(text)]), nameOnly(name), true, origin);
  } catch (error) {
    if (mine !== turn) return;
    tell(
      error instanceof Error && /password/.test(error.message)
        ? error.message
        : 'There is no text to read in that file.',
    );
  } finally {
    if (mine === turn || desk.busy === 'Opening it…') set({ busy: null });
  }
}

function some(chapters: Paragraph[][]): Paragraph[][] {
  const found = chapters.filter(({ length }) => length > 0);
  if (found.length === 0) throw new Error('no text');
  return found;
}

// ---- Pages of a PDF or a photo

/** Makes the lines of the pages that are open. New pages are added to it, so a long book isn't gone through again. */
let liner = new PageLiner();
function linesOfPages(pages: OpenPage[]): PageLine[] {
  liner = new PageLiner();
  pages.forEach(({ page, reading }) => liner.add(page, reading));
  return liner.lines;
}
/** The document whose pages are still being read in. */
let readingIn: string | null = null;
let reads = 0;

async function takePages(file: string, name: string, isPdf: boolean, mine: number): Promise<void> {
  const id = randomUUID();
  const folder = folderOf(id);
  const kept = keepFile(file, folder, isPdf ? 'source.pdf' : `source.${endingOf(name) || 'jpg'}`);
  const opened = await (isPdf ? pageReader.openPdf(kept, folder) : pageReader.openPhoto(kept, folder));
  const page = await opened.read(0);
  if (mine !== turn) return;
  const reading = readingOf(page);
  const isClear = isPlain(reading);
  const pages = [{ page, reading: isClear ? reading : { ...reading, order: [] } }];
  const lines = linesOfPages(pages);
  const doc: Doc = {
    id,
    kind: 'pages',
    title: nameOnly(name) || (isPdf ? 'A PDF' : 'A photo'),
    at: Date.now(),
    place: null,
    done: 0,
    minutes: 1,
    total: opened.count,
    source: isPdf ? 'source.pdf' : null,
  };
  // With one column there is nothing to ask, so it reads at once.
  set({ doc, sections: [], pages, lines, picking: isClear ? null : 0, busy: null, before: null });
  narrator.open(lines, doc.title);
  if (isClear && lines.length > 0) narrator.play();
  show('/read');
  await library.addDoc(doc);
  await library.addPage(id, 0, page, pages[0].reading);
  await refresh();
  await readOn(id, opened, 1, isClear && lines.length === 0);
}

/** Reads the other pages in while the first one is heard. */
async function readOn(id: string, opened: OpenedPages, from: number, isWaiting = false): Promise<void> {
  // Closed and opened again, a new round has taken over.
  const round = ++reads;
  const isOpen = () => desk.doc?.id === id && round === reads;
  let fresh: OpenPage[] = [];
  if (from < opened.count) {
    readingIn = id;
    narrator.extend(desk.lines, true);
  }
  const give = (isLast = false) => {
    if (!isOpen()) return;
    if (isLast) readingIn = null;
    const pages = [...desk.pages, ...fresh];
    fresh.forEach(({ page, reading }) => liner.add(page, reading));
    fresh = [];
    const { lines } = liner;
    set({ pages, lines });
    narrator.extend(lines, !isLast);
    if (isWaiting && lines.length > 0) {
      // The first page had no words, such as a cover.
      isWaiting = false;
      narrator.play();
    }
  };
  for (let number = from; number < opened.count && isOpen(); number++) {
    const page = await opened.read(number).catch(() => null);
    const reading = readingOf(page ?? missingPage);
    // A page that doesn't open isn't kept, and the ones after it keep their numbers.
    if (page) await library.addPage(id, number, page, reading);
    fresh.push({ page: page ?? missingPage, reading });
    // One by one at first, and later in bunches, which is less work for a long book.
    if (number < 6 || fresh.length >= 12) give();
  }
  give(true);
  if (!isOpen()) return;
  const minutes = minutesOf(desk.lines.reduce((sum, { text }) => sum + text.length, 0));
  set({ doc: { ...desk.doc!, minutes } });
  await library.setMinutes(id, minutes);
  if (desk.lines.length === 0 && desk.picking === null) tell('No words were found on these pages.');
  await refresh();
}

export function pickArea(area: number) {
  const { picking } = desk;
  if (picking === null) return;
  const { reading } = desk.pages[picking];
  const order = reading.order.includes(area)
    ? reading.order.filter((one) => one !== area)
    : [...reading.order, area];
  setReading(picking, { ...reading, order });
}
export function guessPicks() {
  if (desk.picking !== null) setReading(desk.picking, readingOf(desk.pages[desk.picking].page));
}
export function clearPicks() {
  if (desk.picking !== null) setReading(desk.picking, { ...desk.pages[desk.picking].reading, order: [] });
}
function setReading(number: number, reading: Reading) {
  set({ pages: desk.pages.map((one, at) => (at === number ? { ...one, reading } : one)) });
}

export function startPicking(number: number) {
  narrator.pause();
  set({ picking: number });
}
/** Reads the page in the order that was picked. */
export function finishPicking() {
  const { picking, doc, pages } = desk;
  if (picking === null || !doc) return;
  const lines = linesOfPages(pages);
  set({ picking: null, lines, before: null });
  narrator.open(lines, doc.title);
  if (readingIn === doc.id) narrator.extend(lines, true);
  const first = (lines as PageLine[]).findIndex(({ spots }) => spots[0]?.page === picking);
  if (first >= 0) narrator.playFrom(first);
  library.setReading(doc.id, picking, pages[picking].reading).catch(() => undefined);
}

// ---- Recent

/** Opens something from Recent at the word it stopped at. */
export async function openDoc(id: string, isShown = true): Promise<boolean> {
  if (desk.doc?.id === id) {
    if (isShown) show('/read');
    return true;
  }
  turn += 1;
  const [doc, sections, pages] = await Promise.all([
    library.doc(id),
    library.sections(id),
    library.pages(id),
  ]);
  if (!doc) return false;
  const lines = doc.kind === 'pages' ? linesOfPages(pages) : sections.flatMap(sectionLines);
  const isUnpicked =
    doc.kind === 'pages' && pages[0]?.reading.order.length === 0 && pages[0].reading.areas.length > 0;
  set({ doc, sections, pages, lines, picking: isUnpicked ? 0 : null, before: null });
  const place = findPlace(lines, doc.place, doc.done);
  narrator.open(lines, doc.title, place.line, place.word);
  if (isShown) show('/read');
  await library.touch(id);
  await refresh();
  if (doc.source && pages.length < doc.total) void finishReading(doc, pages.length);
  return true;
}

/** The app was closed before all pages were read in. */
async function finishReading({ id, source: name }: Doc, from: number) {
  const folder = folderOf(id);
  const file = keptFile(folder, name!);
  if (!file) return;
  const opened = await pageReader.openPdf(file, folder).catch(() => null);
  if (opened) await readOn(id, opened, from);
}

export async function renameDoc(id: string, name: string): Promise<void> {
  const title = name.trim();
  if (!title) return;
  if (desk.doc?.id === id) {
    set({ doc: { ...desk.doc, title } });
    narrator.rename(title);
  }
  await library.rename(id, title);
  await refresh();
}

export async function removeDoc(doc: Doc): Promise<void> {
  if (desk.doc?.id === doc.id) closeDoc();
  await library.setDeleted(doc.id, true);
  await refresh();
  tell('Deleted', () => {
    tell(null);
    void library.setDeleted(doc.id, false).then(refresh);
  });
}

function closeDoc() {
  turn += 1;
  narrator.close();
  set({ doc: null, sections: [], pages: [], lines: [], picking: null, before: null });
}

// ---- From Shortcuts and the Action button

/** Reads on: what is open, or else what was read last. */
export async function goOn(): Promise<void> {
  await start();
  const last = desk.doc ?? desk.recent[0];
  if (!last) return tell('Nothing to go on with yet. Paste something first.');
  if (!(await openDoc(last.id)) || desk.picking !== null) return;
  if (narrator.now.status !== 'playing') narrator.play();
}
export async function readCopied(): Promise<void> {
  const text = await getStringAsync().catch(() => '');
  if (text.trim()) await takeText(text);
  else tell('Nothing to paste. Copy some text first.');
}
export async function lookForWanted(): Promise<void> {
  const wanted = lockScreen?.takeWanted();
  if (wanted?.what === 'go-on') await goOn();
  else if (wanted?.what === 'copied') await readCopied();
  else if (wanted?.what === 'text' && wanted.text.trim()) await takeText(wanted.text);
}
lockScreen?.addListener('onWanted', () => void lookForWanted());

// ---- From other apps

/** Takes what the share sheet left. It is looked for when the app opens and each time it comes back. */
export async function lookForShared(): Promise<void> {
  const all = await takeShared().catch(() => []);
  for (const { files, url, text, title } of all) {
    if (files.length > 0) for (const { file, name } of files) await takeFile(file, name);
    else if (text && !(url && text.length < 300)) await takeText(text, title ?? undefined);
    else if (url) await takeAddress(url);
  }
}

/** A link that opens the app, or a file that another app sent. False for any other link. */
export function takeLink(link: string): boolean {
  if (pcLinkIn(link)) {
    void connectPc(link);
    return true;
  }
  if (link.startsWith('file://')) {
    void takeFile(link, decodeURIComponent(link.split('/').at(-1) ?? ''));
    return true;
  }
  // The same as Shortcuts, for a link on a website or in a note.
  const asked = /^[\w.+-]+:\/\/\/?(go-on|copied)\/?$/.exec(link)?.[1];
  if (asked) {
    void (asked === 'go-on' ? goOn() : readCopied());
    return true;
  }
  const shared = /^[\w.+-]+:\/\/\/?shared\/?(?:\?(.*))?$/.exec(link);
  if (!shared) return false;
  // Without a folder to share, words come in the link itself.
  const said = new URLSearchParams(shared[1] ?? '');
  const text = said.get('text');
  const url = said.get('url');
  if (text && text.length >= 300) void takeText(text);
  else if (url) void takeAddress(url);
  else if (text) void takeText(text);
  else void lookForShared();
  return true;
}
