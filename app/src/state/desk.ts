/**
 * What is open and what comes in. Everything that is pasted, shared or picked goes through here, is kept,
 * and is read at once. Pages of the app only ask it and show it.
 */

import { getStringAsync } from 'expo-clipboard';
import { randomUUID } from 'expo-crypto';

import {
  addressIn,
  findPlace,
  pasteModes,
  placeAt,
  sectionLines,
  type Doc,
  type PasteMode,
  type Section,
} from '@/domain/doc';
import { backupEnding } from '@/domain/backup';
import { languageOf } from '@/domain/language';
import { Listeners } from '@/domain/listeners';
import { withSayings } from '@/domain/sayings';
import {
  Headers,
  pickedFor,
  readingLike,
  sameText,
  withBox,
  withLess,
  withoutHeaders,
} from '@/domain/page-rules';
import { fileBehind, nameBehind } from '@/domain/address';
import { lettersOf } from '@/domain/letters';
import { articleIn, bookIn, wordFileIn } from '@/domain/markup';
import {
  type Box,
  isPlain,
  looksLikeComic,
  missingPage,
  movedId,
  PageLiner,
  readingOf,
  type Comic,
  type Page,
  type PageLine,
  type Reading,
} from '@/domain/pages';
import { NotAVoice, readOwnVoice, type OwnVoice } from '@/domain/own-voice';
import { fitSteps } from '@/domain/translation';
import { linesOf, minutesOf, paragraphsOf, titleOf, type Line, type Paragraph } from '@/domain/text';
import { bytesOf } from '@/files/bytes';
import { dropFetched, fetchFile } from '@/files/fetched';
import { keepFile, keepText, keptFile } from '@/files/keep';
import { pageReader } from '@/files/page-reader';
import type { OpenedPages } from '@/files/page-reader.types';
import { dropFolder, dropPictures, folderOf } from '@/files/pictures';
import { dropHanded, isHanded } from '@/files/handed';
import { takeShared } from '@/files/shared';
import { library } from '@/storage/library';
import { lockScreen } from '@/voice/lock-screen';
import { Narrator, skipLengths, type Choice } from '@/voice/narrator';
import { kokoro } from '@/voice/on-phone/kokoro';
import { keepVoice, openVoiceFile } from '@/voice/on-phone/own';
import { dropOwnVoice, getPack, packState, placeOwnVoices, removePack } from '@/voice/on-phone/packs';
import { phonon } from '@/voice/on-phone/phonon';
import { pokka } from '@/voice/on-phone/pokka';
import {
  firstFavorites,
  firstFrench,
  firstSpeaker,
  isFrench,
  ownSpeaker,
  setOwnVoices,
  speakerOf,
  speakers,
  type PackId,
  type Speaker,
} from '@/voice/on-phone/speakers';
import { nobody } from '@/voice/source';
import { engines } from '@/voice/on-phone/engine';
import { Pc, PcKey, pcLinkIn, type PcAnswer, type PcLink } from '@/voice/pc';

import { look } from './backup';
import { takeDeck } from './deck';
import { adding, isSound } from './adding';
import { readLastPlace } from './last-place';
import { keep as keepSafe, keepSetting, onTrouble, tryAgain } from './keep';
import { extras, practiceNow, readExtras, saysNow, setExtras, type Extras } from './extras';

/** Some words that were held. `text` is what stands there. */
export type Selected = { line: number; from: number; to: number; text: string };
export type OpenPage = { page: Page; reading: Reading };
export type Desk = {
  /** False until the settings and the list are read. */
  isReady: boolean;
  /** The library didn't open. */
  isShut: boolean;
  recent: Doc[];
  /** What stays on top of Recent, by its ID, the newest pin first. */
  pins: string[];
  doc: Doc | null;
  sections: Section[];
  pages: OpenPage[];
  lines: Line[] | PageLine[];
  /** The page whose columns are being picked, or null. */
  picking: number | null;
  /** The order that is picked now also counts for the pages after it. */
  isForAll: boolean;
  /** What is selected, or null. The keys for it show meanwhile. */
  selected: Selected | null;
  /** What is being fetched or opened, in words. */
  busy: string | null;
  /** Something to tell, with Undo when that is possible. */
  note: { text: string; undo?: () => void; label?: string } | null;
  pasteMode: PasteMode;
  /** What is read after this, by its ID. */
  next: string[];
  voice: { from: PackId | 'pc' | 'phone'; id: string };
  /** The voice for what is written in French. */
  french: string;
  /** The voice and the speed only count for the text that is open. */
  hasOwnSound: boolean;
  /** Voices from files of the player's own. */
  ownVoices: OwnVoice[];
  /** The voices with a star, as `kokoro/heart` or `pc/heart`. */
  favorites: string[];
  textSize: number;
  /** How much larger or smaller than what fits both languages are on Translate. */
  bothSteps: number;
  /** Translate shows the whole text, and not one sentence. */
  isWhole: boolean;
  /** Which boxes of Translate have the other language under their words. */
  under: Under;
  /** The box with the literal words is open below the whole text. */
  isLiteralOpen: boolean;
  /** Seconds of the two arrows. */
  skip: number;
  /** The screen stays on while something is read. */
  isAwake: boolean;
  /** The small buzzes under the finger. */
  hasBuzz: boolean;
  /** Where it was before a tap on another word, for a while. */
  before: { line: number; word: number } | null;
  /** The name of a theme, or `auto` to follow the iPhone. */
  theme: string;
  pc: { link: PcLink; answer: PcAnswer | null; state: 'looking' | 'here' | 'gone' | 'key' } | null;
};

export type Under = { fr: boolean; en: boolean; literal: boolean };
export const textSizes = [15, 17, 20, 24, 29] as const;
export const narrator = new Narrator();

let desk: Desk = {
  isReady: false,
  isShut: false,
  recent: [],
  pins: [],
  hasOwnSound: false,
  doc: null,
  sections: [],
  pages: [],
  lines: [],
  picking: null,
  isForAll: true,
  selected: null,
  busy: null,
  note: null,
  pasteMode: 'new',
  next: [],
  voice: { from: 'phone', id: '' },
  french: firstFrench.id,
  ownVoices: [],
  favorites: firstFavorites,
  textSize: 1,
  bothSteps: 0,
  isWhole: false,
  under: { fr: true, en: true, literal: true },
  isLiteralOpen: true,
  skip: skipLengths[0],
  isAwake: false,
  hasBuzz: true,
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
type Wanted =
  | '/read'
  | '/recording'
  | '/voices'
  | '/backup'
  | { pathname: '/translate'; params: { line: number } }
  | { pathname: '/web'; params: { address: string } };
let wanted: Wanted | null = null;
const openers = new Listeners();
export const onWanted = openers.add;
export function takeWanted() {
  const page = wanted;
  wanted = null;
  return page;
}
function show(page: Wanted) {
  wanted = page;
  openers.tell();
}

let noteTimer: ReturnType<typeof setTimeout> | undefined;
/** `label` is what the key says, when it does something else than Undo. */
export function tell(text: string | null, undo?: () => void, label?: string) {
  clearTimeout(noteTimer);
  set({ note: text === null ? null : { text, undo, label } });
  if (text) noteTimer = setTimeout(() => set({ note: null }), undo ? 7000 : 4500);
}

const sayTrouble = () =>
  tell(
    'That couldn’t be saved. Is the iPhone full?',
    () => void tryAgain().then((isSaved) => (isSaved ? tell('Saved.') : sayTrouble())),
    'Try again',
  );
onTrouble(sayTrouble);

const refresh = async () => set({ recent: await library.recent(desk.pins) });
/** For a page that lists what was read, when it comes into view. */
export const readRecent = () => void refresh().catch(() => undefined);

/** Changes with everything that is opened, so a slow file never lands in something else. */
let turn = 0;

// ---- Start

let starting: Promise<void> | null = null;
export const start = () =>
  (starting ??= begin().catch((error) => {
    // Nothing is lost by that, and the next one who asks tries again.
    starting = null;
    set({ isShut: true });
    throw error;
  }));

async function begin() {
  const saved = await library.settings();
  const pins = read<string[]>(saved.pins) ?? [];
  const recent = await library.recent(pins);
  readExtras(saved.extras);
  for (const [name, value] of Object.entries(saved))
    if (name.startsWith(neverKey('')))
      never.set(name.slice(neverKey('').length), read<string[]>(value) ?? []);
    else if (name.startsWith(soundKey(''))) {
      const sound = read<Sound>(value);
      if (sound) ownSounds.set(name.slice(soundKey('').length), sound);
    }
  draft = read<Draft>(saved.draft) ?? draft;
  narrator.setPractice(practiceNow());
  const link = read<PcLink>(saved.pc);
  const pc = link ? new Pc(link) : null;
  source = pc;
  const ownVoices = read<OwnVoice[]>(saved.ownVoices) ?? [];
  setOwnVoices(ownVoices);
  await placeOwnVoices(ownVoices).catch(() => undefined);
  usual = {
    voice: known(read<Desk['voice']>(saved.voice) ?? desk.voice),
    french: speakerOf(saved.french ?? '') ? saved.french : firstFrench.id,
    speed: Number(saved.speed) || 1,
  };
  set({
    isReady: true,
    isShut: false,
    recent,
    pins,
    pasteMode: pasteModes.find((one) => one === saved.pasteMode) ?? 'new',
    next: (read<string[]>(saved.next) ?? []).filter((id) => recent.some((doc) => doc.id === id)),
    voice: usual.voice,
    french: usual.french,
    ownVoices,
    favorites: read<string[]>(saved.favorites) ?? desk.favorites,
    bothSteps: Number(saved.bothSteps ?? 0),
    isWhole: saved.whole === 'on',
    under: { ...desk.under, ...read<Partial<Under>>(saved.under) },
    isLiteralOpen: saved.literal !== 'off',
    textSize: Math.min(textSizes.length - 1, Number(saved.textSize ?? 1)),
    skip: skipLengths.find((one) => one === Number(saved.skip)) ?? skipLengths[0],
    isAwake: saved.awake === 'on',
    hasBuzz: saved.buzz !== 'off',
    theme: saved.theme ?? 'auto',
    pc: link && { link, answer: null, state: 'looking' },
  });
  readLastPlace(read(saved.lastPlace));
  if (saved.restored) {
    tell(saved.restored);
    void library.dropSetting('restored').catch(() => undefined);
  }
  narrator.setSpeed(usual.speed);
  translated = saved.translated ?? null;
  narrator.setSkip(desk.skip);
  applyVoice();
  sourceOf(desk.voice.from)
    ?.prepare(desk.voice.id)
    .catch(() => undefined);
  void lookForPc();
  // Pages of a PDF are drawn again when they are looked at, so their pictures need no room meanwhile.
  desk.recent.filter(({ id, source }) => source && id !== desk.doc?.id).forEach(({ id }) => dropPictures(id));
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

function applyVoice(isGentle = false) {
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
  narrator.choose({ voices, phoneVoice: from === 'phone' ? id || null : null, french }, isGentle);
  // What isn't used gives its memory back. One that steps in opens by itself.
  for (const pack of Object.keys(onPhone) as PackId[])
    if (pack !== from && !(french && pack === reader?.from))
      void engines[pack]?.rest().catch(() => undefined);
}

/** Picks a voice on the iPhone. The first time it fetches it, and what reads now goes on until it is there. */
export async function pickSpeaker({ from, id }: Speaker = firstSpeaker): Promise<void> {
  waiting = id;
  if (packState(from).kind !== 'ready') {
    if (!(await getPack(from))) return;
    await placeOwnVoices(desk.ownVoices);
  }
  // Someone may have picked another one meanwhile.
  if (waiting !== id) applyVoice();
  else if (isFrench(speakerOf(id)!)) pickFrench(id);
  else pickVoice({ from, id });
}
let waiting: string | null = null;

function setOwn(ownVoices: OwnVoice[]) {
  setOwnVoices(ownVoices);
  set({ ownVoices });
  void keepSetting('ownVoices', JSON.stringify(ownVoices));
}

/** Adds a voice from a file, made for Pokka, and says something with it. */
export async function takeVoice(file: string, name: string): Promise<void> {
  if (packState('pokka').kind === 'none') return tell('Voices from a file need an iPhone with iOS 18.');
  try {
    const bytes = await openVoiceFile(file);
    const voice = { ...readOwnVoice(bytes, name), id: `own-${randomUUID().slice(0, 8).toLowerCase()}` };
    // The same name again is a newer file of the same voice.
    const before = desk.ownVoices.find((one) => one.name === voice.name);
    keepVoice(voice.id, bytes);
    setOwn([...desk.ownVoices.filter((one) => one !== before), voice]);
    if (before) {
      if (desk.favorites.includes(`pokka/${before.id}`)) {
        turnFavorite(`pokka/${before.id}`);
        turnFavorite(`pokka/${voice.id}`);
      }
      await dropOwnVoice(before);
    }
    await placeOwnVoices(desk.ownVoices);
    if (packState('pokka').kind !== 'ready')
      return tell(`${voice.name} is added. Tap it under Voices to get Pokka, which speaks with it.`);
    tell(before ? `${voice.name} is replaced.` : `${voice.name} is one of your voices now.`);
    await pickSpeaker(ownSpeaker(voice));
  } catch (error) {
    tell(error instanceof NotAVoice ? error.message : 'That voice file didn’t open.');
  }
}

export function renameVoice(id: string, name: string): void {
  if (!name.trim()) return;
  setOwn(desk.ownVoices.map((one) => (one.id === id ? { ...one, name: name.trim() } : one)));
}

export async function removeVoice(voice: OwnVoice): Promise<void> {
  const isUsed = desk.voice.id === voice.id;
  setOwn(desk.ownVoices.filter(({ id }) => id !== voice.id));
  if (isUsed) pickAnother();
  const bytes = await dropOwnVoice(voice);
  tell(`${voice.name} is deleted`, () => {
    tell(null);
    if (!bytes) return;
    keepVoice(voice.id, bytes);
    setOwn([...desk.ownVoices, voice]);
    void placeOwnVoices(desk.ownVoices).then(() => {
      if (isUsed) pickVoice({ from: 'pokka', id: voice.id }, false);
    });
  });
}

/** Gives a voice a star, or takes it away. */
export function turnFavorite(name: string) {
  const favorites = desk.favorites.includes(name)
    ? desk.favorites.filter((one) => one !== name)
    : [...desk.favorites, name];
  set({ favorites });
  void keepSetting('favorites', JSON.stringify(favorites));
}

function pickFrench(french: string) {
  set({ french });
  keepSound({ french });
  applyVoice();
  if (narrator.now.status !== 'playing') sayExample(frenchExample);
}

export function dropPack(pack: PackId) {
  removePack(pack);
  if (desk.voice.from !== pack) return applyVoice();
  pickAnother();
}

/** When the voice that was used is gone. */
const pickAnother = () => pickVoice(another(), false);
function another(): Desk['voice'] {
  const isThere = (one: Speaker) => !isFrench(one) && packState(one.from).kind === 'ready';
  const other = [firstSpeaker, ...speakers].find(isThere);
  return other ? { from: other.from, id: other.id } : { from: 'phone', id: '' };
}
/** A voice that was picked can be missing from a newer app, or was on a PC that isn't connected any more. */
const known = (voice: Desk['voice']) =>
  voice.from === 'phone' || (voice.from === 'pc' ? source : speakerOf(voice.id)) ? voice : another();

/** How something is read. A French story can stay slow while an article is fast. */
type Sound = { voice: Desk['voice']; french: string; speed: number };
/** For every text without a voice and a speed of its own. */
let usual: Sound = { voice: desk.voice, french: desk.french, speed: 1 };
/** By text. */
const ownSounds = new Map<string, Sound>();
const soundKey = (doc: string) => `sound ${doc}`;

/** Takes over the voice and the speed of the text that was opened. */
function soundFor(doc: string | null) {
  const own = doc ? ownSounds.get(doc) : undefined;
  const { voice, french, speed } = own ?? usual;
  narrator.setSpeed(speed);
  set({ voice: known(voice), french: speakerOf(french) ? french : firstFrench.id, hasOwnSound: !!own });
  applyVoice();
}
/** Keeps a change for the text that is open, or for all. */
function keepSound(change: Partial<Sound>) {
  const { doc, hasOwnSound } = desk;
  if (doc && hasOwnSound) {
    const own = { ...(ownSounds.get(doc.id) ?? usual), ...change };
    ownSounds.set(doc.id, own);
    return void keepSetting(soundKey(doc.id), JSON.stringify(own));
  }
  usual = { ...usual, ...change };
  for (const [name, value] of Object.entries(change))
    void keepSetting(name, typeof value === 'object' ? JSON.stringify(value) : String(value));
}
/** The voice and the speed count only for this text from now on, or are the usual ones again. */
export function setOwnSound(hasOwnSound: boolean) {
  const { doc, voice, french } = desk;
  if (!doc || hasOwnSound === desk.hasOwnSound) return;
  if (hasOwnSound) {
    set({ hasOwnSound });
    return keepSound({ voice, french, speed: narrator.now.speed });
  }
  ownSounds.delete(doc.id);
  void keepSafe(`setting ${soundKey(doc.id)}`, () => library.dropSetting(soundKey(doc.id)));
  soundFor(doc.id);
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
  else if (found.state === 'here') applyVoice(true);
  if (found.state === 'here' && found.answer?.waiting) await takeSent(mine);
}

/** True while files from the PC come in. They never cut off what is being read. */
let isSending = false;
/** Set once one of them has opened, so the others wait behind it. */
let hasOpened = false;

/** What was sent from the page on the PC. Pictures that were sent together are one document. */
async function takeSent(pc: Pc): Promise<void> {
  if (isSending) return;
  isSending = true;
  hasOpened = false;
  try {
    const sent = await pc.waiting();
    type Sent = { id: string; file: string; name: string };
    let pictures: Sent[] = [];
    const open = async (files: Sent[]) => {
      if (files.length === 0) return;
      const isText = files.length === 1 && endingOf(files[0].name) === 'txt';
      const text = isText ? new TextDecoder().decode(await bytesOf(files[0].file)) : '';
      // A link that was sent is the page behind it.
      if (addressIn(text)) await takeAddress(text.trim());
      else await takeFiles(files);
      hasOpened = true;
      // Only now, so a file that comes in while the app is closed isn't lost.
      for (const { id, file } of files) {
        await pc.drop(id);
        dropFetched(file);
      }
    };
    for (const { id, name, url, headers } of sent) {
      const file = await fetchFile(url, headers, `${id}.${endingOf(name) || 'txt'}`);
      if (pictureEnding.test(endingOf(name))) pictures.push({ id, file, name });
      else {
        await open(pictures);
        pictures = [];
        await open([{ id, file, name }]);
      }
    }
    await open(pictures);
  } catch {
    tell('What you sent from the PC didn’t come through. It is still there.');
  } finally {
    isSending = false;
  }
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
  void keepSetting('pc', '');
  if (desk.voice.from === 'pc') pickVoice({ from: 'phone', id: '' }, false);
}

const example = 'The path behind the church ends at the bakery, and the back door opens at four.';
const frenchExample =
  'Le chemin derrière l’église mène à la boulangerie, et la porte du fond ouvre à quatre heures.';
const sayExample = (text: string) => narrator.preview(linesOf([{ text, isHead: false }], 'example')[0]);

export function pickVoice(voice: Desk['voice'], isHeard = true) {
  set({ voice });
  keepSound({ voice });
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
  keepSound({ speed });
}
export function setSkip(skip: number) {
  set({ skip });
  narrator.setSkip(skip);
  void keepSetting('skip', String(skip));
}
export function setBuzz(hasBuzz: boolean) {
  set({ hasBuzz });
  void keepSetting('buzz', hasBuzz ? 'on' : 'off');
}
export function setAwake(isAwake: boolean) {
  set({ isAwake });
  void keepSetting('awake', isAwake ? 'on' : 'off');
}
export function setPasteMode(pasteMode: PasteMode) {
  set({ pasteMode });
  void keepSetting('pasteMode', pasteMode);
}
export function setTheme(theme: string) {
  set({ theme });
  void keepSetting('theme', theme);
}
export function setTextSize(textSize: number) {
  set({ textSize });
  void keepSetting('textSize', String(textSize));
}
export function changeBothSteps(by: number) {
  const bothSteps = Math.min(fitSteps.most, Math.max(fitSteps.least, desk.bothSteps + by));
  set({ bothSteps });
  void keepSetting('bothSteps', String(bothSteps));
}

export function setWhole(isWhole: boolean) {
  set({ isWhole });
  void keepSetting('whole', isWhole ? 'on' : 'off');
}

export function turnUnder(box: keyof Under) {
  const under = { ...desk.under, [box]: !desk.under[box] };
  set({ under });
  void keepSetting('under', JSON.stringify(under));
}
export function openLiteral(isLiteralOpen: boolean) {
  set({ isLiteralOpen });
  void keepSetting('literal', isLiteralOpen ? 'on' : 'off');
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
  const isMoving = status === 'playing';
  library
    .setPlace(doc.id, place, done)
    // How much is left shows on Home, and while it reads Home asks for it when it opens.
    .then(() => (isMoving ? undefined : refresh()))
    .catch(() => undefined);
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
  set({ selected: null });
  narrator.playFrom(line, word);
}
export function jumpBack() {
  const { before } = desk;
  setBefore(null);
  if (before) narrator.playFrom(before.line, before.word);
}

// ---- Holding a word

let wasPlaying = false;
/** Selects a word that was held. The voice waits until that is over. */
export function select(selected: Selected) {
  if (!desk.selected) wasPlaying = narrator.now.status === 'playing';
  narrator.pause();
  set({ selected });
}
/** The handles were moved. */
export function reselect(change: Partial<Selected>) {
  if (desk.selected) set({ selected: { ...desk.selected, ...change } });
}
/** Goes on reading, unless something else happens with it now. */
export function unselect(isGoingOn = true) {
  if (!desk.selected) return;
  set({ selected: null });
  if (isGoingOn && wasPlaying && narrator.now.status === 'paused') narrator.play();
  wasPlaying = false;
}

/** The page with the translation opens for this line, and the voice waits. */
let isWaitingFor = false;
let shown = -1;
export function translateBegin(): number {
  const { line } = desk.selected ?? narrator.now;
  isWaitingFor = desk.selected ? wasPlaying : narrator.now.status === 'playing';
  unselect(false);
  narrator.pause();
  return line;
}
/** Another sentence is shown there, or -1 for one that was written. */
export function translateShows(line: number) {
  shown = line;
  const id = desk.doc?.id;
  if (line < 0 || !id || id === translated) return;
  translated = id;
  void keepSetting('translated', id);
}
/** The text that was translated last. */
let translated: string | null = null;
/**
 * What the tab Translate shows: what is read right now, or else the text that was translated last. Returns its
 * line, or -1 when there is none yet.
 */
export async function translateAgain(isReading: boolean): Promise<number> {
  await start();
  const isHere = !!desk.doc && (isReading || narrator.now.status === 'playing');
  const isThere = desk.recent.some(({ id }) => id === translated);
  if (!isHere && translated && isThere && !(await openDoc(translated, false))) return -1;
  // Its columns have to be tapped first.
  if (desk.lines.length === 0 || desk.picking !== null) return -1;
  return translateBegin();
}
/** It is closed. The voice goes on from the start of the sentence that was shown, if it was reading before. */
export function translateDone() {
  if (shown >= 0 && isWaitingFor && narrator.now.status !== 'playing') narrator.playFrom(shown);
  isWaitingFor = false;
}

// ---- Extras

/** What is never read, by document. */
const never = new Map<string, string[]>();
const neverKey = (doc: string) => `never ${doc}`;

/** Lines with what the voice says for them: words said your way, and nothing for what is left out. */
const asSaid = <T extends Line>(lines: T[], doc = desk.doc?.id): T[] =>
  withLess(withSayings(lines, saysNow()), extras.get().leave, never.get(doc ?? '') ?? []);

/** New lines in the same places. The voice goes on from its word. */
function resay() {
  const lines = linesNow(desk);
  if (lines.length === 0) return;
  set({ lines });
  narrator.replace(lines);
  if (readingIn === desk.doc?.id) narrator.extend(lines, true);
}

/** A sentence is skipped from now on, wherever it stands in this text. */
export function setNever(text: string, isNever: boolean) {
  const { doc } = desk;
  if (!doc) return;
  const same = sameText(text);
  const others = (never.get(doc.id) ?? []).filter((one) => one !== same);
  const all = isNever ? [...others, same] : others;
  never.set(doc.id, all);
  void keepSetting(neverKey(doc.id), JSON.stringify(all));
  resay();
}

/** The lines of what is open, said the way they were asked for. */
const linesNow = ({ doc, sections, pages }: Desk) =>
  doc?.kind === 'pages'
    ? asSaid(linesOfPages(pages), doc.id)
    : asSaid(sections.flatMap(sectionLines), doc?.id);

export function changeExtras(change: Partial<Extras>) {
  const voiceNow = () => JSON.stringify([saysNow(), extras.get().leave]);
  const before = voiceNow();
  setExtras(change);
  narrator.setPractice(practiceNow());
  if (voiceNow() !== before) resay();
}

// ---- Coming in

/** Text from the clipboard or from another app. An address by itself is fetched. */
export async function takeText(text: string, title?: string, isAdding = false): Promise<void> {
  await start();
  const address = addressIn(text);
  if (address) return takeAddress(address, isAdding);
  const paragraphs = paragraphsOf(text);
  if (paragraphs.length === 0) return tell('There is no text to read in that.');
  await takeParagraphs([paragraphs], title, isAdding, { text, ending: 'txt' });
}

/** On Translate a new text stays on that page, and is quiet until Play. */
let isForTranslate = false;
export async function takeToTranslate(text: string): Promise<void> {
  isWaitingFor = false;
  isForTranslate = true;
  try {
    await takeText(text);
  } finally {
    isForTranslate = false;
  }
}
/** What another app shared opens on Translate when it is French, and French is switched on. */
let isShared = false;
async function takeFromShare(take: () => Promise<void>): Promise<void> {
  isShared = true;
  try {
    await take();
  } finally {
    isShared = false;
  }
}
const isInFrench = (chapters: Paragraph[][]) =>
  languageOf(
    chapters
      .flat()
      .map(({ text }) => text)
      .join('\n')
      .slice(0, 5000),
  ) === 'fr';

/** What is being written, and the text in Recent it is, once it was heard. */
export type Draft = { text: string; doc: string | null };
let draft: Draft = { text: '', doc: null };
export const lastDraft = () => draft;
export function keepDraft(next: Draft) {
  if (next.text === draft.text && next.doc === draft.doc) return;
  draft = next;
  void keepSetting('draft', JSON.stringify(next));
}

/** Reads what was written. Heard before, it is the same text with other words. Returns its ID. */
export async function takeWritten({ text, doc: id }: Draft): Promise<string | null> {
  const isThere = !!id && desk.recent.some((doc) => doc.id === id) && (await openDoc(id, false));
  const paragraphs = paragraphsOf(text);
  if (!isThere || desk.sections.length !== 1 || paragraphs.length === 0) {
    const before = desk.doc?.id;
    await takeText(text);
    return desk.doc && desk.doc.id !== before && desk.doc.kind === 'text' ? desk.doc.id : null;
  }
  const section = { ...desk.sections[0], title: titleOf(paragraphs), paragraphs };
  const isSame = JSON.stringify(section) === JSON.stringify(desk.sections[0]);
  if (!isSame) {
    const lines = asSaid(sectionLines(section), id);
    const minutes = minutesOf(text.length);
    const doc = { ...desk.doc!, title: section.title, minutes };
    set({ doc, sections: [section], lines, before: null, selected: null });
    narrator.open(lines, doc.title);
  }
  narrator.play();
  show('/read');
  if (isSame) return id;
  await keepSafe(`section ${section.id}`, () => library.setSection(id, section));
  await library.rename(id, section.title);
  await library.setMinutes(id, minutesOf(text.length));
  keepOrigin(id, section.id, { text, ending: 'txt' });
  await refresh();
  return id;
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

/** Text goes in something new, or in the text that is open as the next section. */
async function takeParagraphs(
  chapters: Paragraph[][],
  title: string | undefined,
  isAdding: boolean,
  origin: Origin,
): Promise<void> {
  const sections: Section[] = chapters.map((paragraphs) => ({
    id: newId(),
    title: titleOf(paragraphs),
    paragraphs,
  }));
  if (isAdding && desk.doc?.kind === 'pages') return tell('Only pictures can be added to pages.');
  const target = isAdding ? desk.doc : null;
  const isFull = target ? await addTo(target, sections) : false;
  if (isFull) return keepOrigin(target!.id, sections[0].id, origin);
  const goesToTranslate = isShared && extras.get().french && isInFrench(chapters);
  const staysQuiet = isForTranslate || goesToTranslate;
  const waits = !staysQuiet && isLater();
  if (!waits) turn += 1;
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
  const saveText = () => keepSafe(`text ${doc.id}`, () => library.addText(doc, sections));
  if (waits) {
    if (!(await saveText())) return;
    keepOrigin(doc.id, sections[0].id, origin);
    return addNext(doc);
  }
  const lines = asSaid(sections.flatMap(sectionLines), doc.id);
  // It is read before it is saved, so nothing waits for the storage.
  set({ doc, sections, pages: [], lines, picking: null, busy: null, before: null, selected: null });
  narrator.open(lines, doc.title);
  soundFor(doc.id);
  if (goesToTranslate) {
    isWaitingFor = false;
    show({ pathname: '/translate', params: { line: 0 } });
  }
  if (!staysQuiet) {
    narrator.play();
    show('/read');
  }
  await saveText();
  keepOrigin(doc.id, sections[0].id, origin);
  await refresh();
}

/** A recording beside its text. Like a text on Translate, it is quiet until Play. */
export async function openRecording(id: string, section: Section): Promise<void> {
  await start();
  turn += 1;
  const { file, seconds } = section.recording!;
  const doc: Doc = {
    id,
    kind: 'text',
    title: section.title,
    at: Date.now(),
    place: null,
    done: 0,
    minutes: Math.max(1, Math.round(seconds / 60)),
    total: 0,
    source: file.split('/').at(-1)!,
  };
  const sections = [section];
  await keepSafe(`text ${id}`, () => library.addText(doc, sections));
  const lines = asSaid(sectionLines(section), id);
  set({ doc, sections, pages: [], lines, picking: null, busy: null, before: null, selected: null });
  narrator.open(
    lines,
    doc.title,
    Math.max(
      0,
      lines.findIndex(({ isSkipped }) => !isSkipped),
    ),
  );
  soundFor(id);
  setWhole(true);
  await refresh();
}

const newId = () => randomUUID().slice(0, 8);

async function addTo(target: Doc, added: Section[]): Promise<boolean> {
  if (desk.doc?.id !== target.id && !(await openDoc(target.id, false))) return false;
  const first = desk.lines.length;
  const sections = [...desk.sections, ...added];
  const lines = asSaid(sections.flatMap(sectionLines));
  const isPlaying = narrator.now.status === 'playing';
  const minutes = minutesOf(lines.reduce((sum, { text }) => sum + text.length, 0));
  set({ sections, lines, doc: { ...desk.doc!, minutes } });
  narrator.extend(lines);
  // What is being heard goes on, and the new section waits for its turn.
  if (!isPlaying) narrator.playFrom(first);
  show('/read');
  const undo = () => added.forEach(({ id }) => void removeSection(id));
  tell(`Added as section ${sections.length}`, undo);
  for (const section of added)
    await keepSafe(`section ${section.id}`, () => library.addSection(target.id, section));
  await library.setMinutes(target.id, minutes);
  await library.touch(target.id);
  await refresh();
  return true;
}

export async function removeSection(id: string): Promise<void> {
  const { doc } = desk;
  const sections = desk.sections.filter((section) => section.id !== id);
  if (!doc || sections.length === 0 || sections.length === desk.sections.length) return;
  const lines = asSaid(sections.flatMap(sectionLines));
  set({ sections, lines, before: null, selected: null });
  narrator.replace(lines);
  await library.removeSection(doc.id, id);
}

const longestFetch = 20_000;
const largestPage = 8_000_000;

/** The page that is shown in the browser. */
export async function takePage(html: string): Promise<void> {
  const { title, paragraphs } = articleIn(html);
  if (paragraphs.length === 0) return tell('There is no text to read on this page.');
  await takeParagraphs([paragraphs], title, false, { text: html, ending: 'html' });
}

/** A page whose text only comes in a browser, or after a sign-in, can still be heard from there. */
const offerBrowser = (why: string, address: string) =>
  tell(why, () => show({ pathname: '/web', params: { address } }), 'Open it here');

export async function takeAddress(address: string, isAdding = false): Promise<void> {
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
    const ending = fileBehind(answer.headers.get('Content-Type') ?? '', address);
    if (ending) {
      over.abort();
      clearTimeout(timer);
      set({ busy: 'Getting the file…' });
      const file = await fetchFile(address, {}, `${mine}.${ending}`);
      if (mine === turn) await takeFile(file, nameBehind(address, ending));
      return dropFetched(file);
    }
    const html = lettersOf(new Uint8Array(await answer.arrayBuffer()));
    if (mine !== turn) return;
    const isPlainText = /text\/plain/.test(answer.headers.get('Content-Type') ?? '');
    const { title, paragraphs } = isPlainText
      ? { title: '', paragraphs: paragraphsOf(html) }
      : articleIn(html.slice(0, largestPage));
    if (paragraphs.length === 0) return offerBrowser('No text came with that page.', address);
    await takeParagraphs([paragraphs], title, isAdding, { text: html, ending: isPlainText ? 'txt' : 'html' });
  } catch {
    if (mine === turn) offerBrowser('That page didn’t come through.', address);
  } finally {
    clearTimeout(timer);
    if (mine === turn) set({ busy: null });
  }
}

const pictureEnding = /^(jpe?g|png|heic|heif|webp|gif|tiff?)$/;
const endingOf = (name: string) => /\.([a-z0-9]+)$/i.exec(name)?.[1].toLowerCase() ?? '';
/** A name from a link has signs such as `%20` in it, and one from the PC can have a real "%". */
const unsigned = (name: string) => {
  try {
    return decodeURIComponent(name);
  } catch {
    return name;
  }
};
const nameOnly = (name: string) =>
  unsigned(name)
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/[_]+/g, ' ')
    .trim();

const voiceEnding = 'safetensors';
const deckEnding = 'apkg';
/** A file or a photo. It always gets a place of its own in Recent. A voice goes to the others. */
export async function takeFile(file: string, name: string, type = '', how: How = {}): Promise<void> {
  await start();
  const ending = endingOf(name) || endingOf(file.split('?')[0]);
  if (ending === voiceEnding) return takeVoice(file, name);
  if (ending === deckEnding) {
    const title = nameOnly(name);
    // One of 150 MB takes a while.
    set({ busy: `Adding ${title}…` });
    const place = await takeDeck(file, title);
    dropHanded(file);
    set({ busy: null });
    return tell(
      place === null
        ? 'There are no words in that deck that can be read.'
        : place === 0
          ? `Words of ${title} are underlined when you translate.`
          : `${title} fills in what your first deck doesn’t have. Its words get dots under them.`,
    );
  }
  if (isSound(name, type)) return takeSounds([{ file, name, type }]);
  if (ending === backupEnding) {
    show('/backup');
    return look(file);
  }
  const mine = ++turn;
  set({ busy: 'Opening it…' });
  try {
    if (ending === 'pdf' || /pdf/.test(type)) return await takePages(file, name, mine);
    if (/^image\//.test(type) || pictureEnding.test(ending)) {
      return await takePictures([file], name, mine, how);
    }
    if (ending === 'doc' || ending === 'pages' || ending === 'rtf') {
      return tell('This kind of file can’t be read yet. Save it as PDF or DOCX first.');
    }
    const bytes = await bytesOf(file);
    if (mine !== turn) return;
    const origin = { file, ending: ending || 'txt' };
    if (ending === 'docx')
      return await takeParagraphs(some([wordFileIn(bytes)]), nameOnly(name), false, origin);
    if (ending === 'epub') {
      const { title, chapters } = bookIn(bytes);
      return await takeParagraphs(some(chapters), title || nameOnly(name), false, origin);
    }
    const text = lettersOf(bytes);
    if (/^x?html?$/.test(ending)) {
      const { title, paragraphs } = articleIn(text);
      return await takeParagraphs(some([paragraphs]), title || nameOnly(name), false, origin);
    }
    await takeParagraphs(some([paragraphsOf(text)]), nameOnly(name), false, origin);
  } catch (error) {
    if (mine !== turn) return;
    tell(
      error instanceof Error && /password/.test(error.message)
        ? error.message
        : error instanceof Error && error.message === 'locked'
          ? 'This book is locked by the shop it came from, so only the shop’s own app can open it.'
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

async function takePages(file: string, name: string, mine: number): Promise<void> {
  const id = randomUUID();
  const folder = folderOf(id);
  const kept = keepFile(file, folder, 'source.pdf');
  const opened = await pageReader.openPdf(kept, folder);
  const page = await opened.read(0);
  if (mine !== turn) return;
  await showPages(id, nameOnly(name) || 'A PDF', opened, page, readingOf(page), 'source.pdf');
}

type Opened = OpenedPages & { readingOf?: (page: Page) => Reading };

/** Shows the first page, reads it when there is nothing to ask, and gets the others. */
async function showPages(
  id: string,
  title: string,
  opened: Opened,
  page: Page,
  reading: Reading,
  source: string | null,
): Promise<void> {
  const isComic = !!reading.comic;
  // What waits can't ask, so its order is guessed.
  const isWaiting = isLater();
  const isClear = !isComic && (isWaiting || isPlain(reading));
  const pages = [{ page, reading: isClear || isComic ? reading : { ...reading, order: [] } }];
  const doc: Doc = {
    id,
    kind: 'pages',
    title,
    at: Date.now(),
    place: null,
    done: 0,
    minutes: 1,
    total: opened.count,
    source,
  };
  if (isWaiting) {
    await library.addDoc(doc);
    await library.addPage(id, 0, page, reading);
    // A PDF reads the others in when its turn comes. Pictures have to be read now.
    for (let number = 1; !source && number < opened.count; number++) {
      const other = await opened.read(number).catch(() => missingPage);
      await library.addPage(id, number, other, opened.readingOf?.(other) ?? readingOf(other));
    }
    return addNext(doc);
  }
  const lines = asSaid(linesOfPages(pages), id);
  // With one column there is nothing to ask, so it reads at once.
  set({
    doc,
    sections: [],
    pages,
    lines,
    picking: isClear ? null : 0,
    isForAll: true,
    busy: null,
    before: null,
    selected: null,
  });
  narrator.open(lines, doc.title);
  soundFor(doc.id);
  if (isClear && lines.length > 0) narrator.play();
  show('/read');
  await keepSafe(`text ${id}`, async () => {
    await library.addText(doc, []);
    await library.addPage(id, 0, page, pages[0].reading);
  });
  await refresh();
  await readOn(id, opened, 1, isClear && lines.length === 0);
}

/** Reads the other pages in while the first one is heard. */
async function readOn(id: string, opened: Opened, from: number, isWaiting = false): Promise<void> {
  // Closed and opened again, a new round has taken over.
  const round = ++reads;
  const isOpen = () => desk.doc?.id === id && round === reads;
  let fresh: { page: Page; isBroken: boolean }[] = [];
  const headers = new Headers();
  desk.pages.forEach(({ page }) => headers.add(page));
  if (from < opened.count) {
    readingIn = id;
    narrator.extend(desk.lines, true);
  }
  const give = (isLast = false) => {
    if (!isOpen()) return;
    if (isLast) readingIn = null;
    const pages = [...desk.pages];
    for (const { page, isBroken } of fresh) {
      const number = pages.length;
      const reading = opened.readingOf?.(page) ?? guessFor(page, headers, pickedFor(pages, number));
      pages.push({ page, reading });
      liner.add(page, reading);
      // A page that doesn't open isn't kept, and the ones after it keep their numbers.
      if (!isBroken) void keepSafe(`page ${id} ${number}`, () => library.addPage(id, number, page, reading));
    }
    fresh = [];
    const lines = asSaid(liner.lines);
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
    fresh.push({ page: page ?? missingPage, isBroken: !page });
    headers.add(page ?? missingPage);
    // The second page waits for the third, because a header only shows as one when it comes back. After that
    // they come one by one, and later in bunches, which is less work for a long book.
    if ((number > 1 && number < 6) || fresh.length >= 12) give();
  }
  give(true);
  if (!isOpen()) return;
  const minutes = minutesOf(desk.lines.reduce((sum, { text }) => sum + text.length, 0));
  set({ doc: { ...desk.doc!, minutes } });
  await library.setMinutes(id, minutes);
  if (desk.lines.length === 0 && desk.picking === null) tell('No words were found on these pages.');
  await refresh();
}

/** How a page is read that nobody picked an order for. */
function guessFor(page: Page, headers: Headers, picked?: OpenPage): Reading {
  const guess = withoutHeaders(page, readingOf(page), headers.on(page));
  return picked ? readingLike(page, picked, guess) : guess;
}

/** The order that was picked goes for the pages after it too, until one that was picked by itself. */
function pickForRest(pages: OpenPage[], picked: number): OpenPage[] {
  const headers = new Headers();
  pages.forEach(({ page }) => headers.add(page));
  let isOver = false;
  return pages.map((one, number) => {
    if (number <= picked || isOver) return one;
    if (one.reading.picked === 'after') isOver = true;
    if (one.reading.picked || one.reading.comic) return one;
    const reading = guessFor(one.page, headers, pages[picked]);
    return JSON.stringify(reading) === JSON.stringify(one.reading) ? one : { ...one, reading };
  });
}

/** Something on a page that isn't read, and was tapped. */
export function askToRead(number: number, x: number, y: number) {
  const { page, reading } = desk.pages[number];
  const area = reading.areas.findIndex(
    (one, at) =>
      !reading.order.includes(at) &&
      x >= one.x - 4 &&
      x <= one.x + one.w + 4 &&
      y >= one.y - 4 &&
      y <= one.y + one.h + 4,
  );
  if (area < 0) return;
  const read = () => {
    // It comes before the first one that stands lower.
    const lower = reading.order.findIndex((one) => reading.areas[one].y > reading.areas[area].y);
    const order = reading.order.toSpliced(lower < 0 ? reading.order.length : lower, 0, area);
    setReading(number, { ...reading, order, picked: reading.picked ?? 'page' });
    keep(desk.doc!.id, number, desk.pages[number]);
    resay();
  };
  if (page.rows.length > 0) tell('This part isn’t read.', read, 'Read it');
}

// ---- Pictures: one, or the pages of a comic

/** True when pictures can be added to what is open. A PDF has only its own pages. */
export const takesPictures = ({ doc }: Desk) => doc?.kind === 'pages' && !doc.source;

/** What someone said pictures are, with the key they tapped. A paste or a share doesn't say. */
export type PictureKind = 'comic' | 'page';
/** `isAdding` puts pictures at the end of what is open. Otherwise they are something new. */
export type How = { kind?: PictureKind; isAdding?: boolean };
/** What a new page of pictures is read as. Pages of one comic all go the same way. */
function pictureReading(page: Page, comic: Comic | undefined, kind?: PictureKind): Reading {
  if (kind === 'page') return readingOf(page);
  return readingOf(page, comic ?? (kind === 'comic' || looksLikeComic(page) ? 'left' : undefined));
}

/** Recordings have a page of their own, where their text comes in too. */
function takeSounds(files: { file: string; name: string; type?: string }[]) {
  const go = () => {
    adding.set({ waiting: files });
    show('/recording');
  };
  if (extras.get().recordings) return go();
  tell(
    'Recordings are an extra that is off.',
    () => {
      changeExtras({ recordings: true });
      go();
    },
    'Switch it on',
  );
}

/** Files that came together. Pictures become one document. */
export async function takeFiles(
  files: { file: string; name: string; type?: string }[],
  how: How = {},
): Promise<void> {
  await start();
  const isPicture = ({ name, type = '' }: { name: string; type?: string }) =>
    /^image\//.test(type) || pictureEnding.test(endingOf(name));
  if (files.length > 1 && files.every(isPicture)) {
    const mine = ++turn;
    set({ busy: 'Opening the pages…' });
    try {
      const all = files.map(({ file }) => file);
      return await takePictures(all, nameOnly(files[0].name) || 'Photos', mine, how);
    } catch {
      return tell('Those pictures didn’t open.');
    } finally {
      set({ busy: null });
    }
  }
  // A recording can come with its text.
  if (files.some(({ name, type }) => isSound(name, type))) return takeSounds(files);
  for (const { file, name, type } of files) await takeFile(file, name, type, how);
}

async function takePictures(files: string[], name: string, mine: number, { kind, isAdding }: How) {
  if (isAdding && desk.doc) {
    if (takesPictures(desk)) return addPictures(desk.doc, files);
    return tell('Pictures can’t be added to this. Start with them on the first page of the app.');
  }
  const id = randomUUID();
  const first = await readPicture(id, files[0]);
  if (mine !== turn) return;
  const reading = pictureReading(first, undefined, kind);
  const opened: Opened = {
    count: files.length,
    read: (number) => readPicture(id, files[number]),
    // Someone may have said meanwhile that it is something else.
    readingOf: (page) =>
      desk.doc?.id === id && desk.pages[0]
        ? pictureReading(page, desk.pages[0].reading.comic, changedTo?.doc === id ? changedTo.kind : kind)
        : pictureReading(page, reading.comic, kind),
  };
  const title =
    reading.comic && /^(photo|pasted picture)?$/i.test(nameOnly(name)) ? 'A comic' : nameOnly(name);
  await showPages(id, title || 'A photo', opened, first, reading, null);
}

/** What pictures were changed to while the rest of them was still being read. */
let changedTo: { doc: string; kind: PictureKind } | null = null;

async function readPicture(id: string, file: string): Promise<Page> {
  const [folder, name] = [folderOf(id), newId()];
  const kept = keepFile(file, folder, `source-${name}.${endingOf(file.split('?')[0]) || 'jpg'}`);
  return (await pageReader.openPhoto(kept, folder, name)).read(0);
}

async function addPictures(target: Doc, files: string[]): Promise<void> {
  if (desk.doc?.id !== target.id && !(await openDoc(target.id, false))) return;
  const { comic } = desk.pages[0]?.reading ?? {};
  const added: OpenPage[] = [];
  for (const file of files) {
    const page = await readPicture(target.id, file);
    added.push({ page, reading: pictureReading(page, comic, comic ? 'comic' : 'page') });
  }
  // Something else may have been opened meanwhile.
  if (desk.doc?.id !== target.id) return;
  const first = desk.pages.length;
  const isQuiet = narrator.now.status !== 'playing' && desk.picking === null;
  await putPages([...desk.pages, ...added]);
  // The order of a new page is a guess, so it is shown first, unless something is being heard.
  if (isQuiet) set({ picking: first });
  show('/read');
  const said = added.length === 1 ? `Added as page ${first + 1}` : `Added ${added.length} pages`;
  tell(said, () => void putPages(desk.pages.filter((one) => !added.some(({ page }) => page === one.page))));
}

/** Another list of pages, such as after one was added, moved or taken out. The voice stays at its word. */
async function putPages(pages: OpenPage[]): Promise<void> {
  const { doc } = desk;
  if (!doc || pages.length === 0) return;
  if (readingIn === doc.id) return tell('The pages are still being opened. Try that in a moment.');
  const order = pages.map(({ page }) => desk.pages.findIndex((one) => one.page === page));
  const { line, word, status } = narrator.now;
  const old = desk.lines[line];
  const lines = asSaid(linesOfPages(pages));
  const place = old ? placeAt(old, word) : null;
  const next = findPlace(
    lines,
    place && { ...place, line: movedId(place.line, order) },
    line / Math.max(1, desk.lines.length),
  );
  const minutes = minutesOf(lines.reduce((sum, { text }) => sum + text.length, 0));
  const isAtEnd =
    pages.length > desk.pages.length && order.slice(0, desk.pages.length).every((one, at) => one === at);
  const picking =
    desk.picking === null ? null : pages.findIndex(({ page }) => page === desk.pages[desk.picking!].page);
  set({
    pages,
    lines,
    doc: { ...doc, minutes, total: pages.length },
    before: null,
    selected: null,
    picking: picking === -1 ? Math.min(desk.picking!, pages.length - 1) : picking,
  });
  if (isAtEnd) narrator.extend(lines);
  else {
    narrator.open(lines, doc.title, next.line, next.word);
    if (status === 'playing') narrator.play();
  }
  await keepSafe(`pages ${doc.id}`, () => library.setPages(doc.id, pages));
  await library.setMinutes(doc.id, minutes);
  await refresh();
}

/** The page whose order is being picked goes one place earlier or later. */
export function movePage(by: -1 | 1) {
  const { picking } = desk;
  if (picking === null || !desk.pages[picking + by]) return;
  const pages = [...desk.pages];
  [pages[picking], pages[picking + by]] = [pages[picking + by], pages[picking]];
  void putPages(pages);
}
export function removePage() {
  const { picking, pages, doc } = desk;
  if (picking === null || pages.length < 2) return;
  void putPages(pages.filter((_, at) => at !== picking));
  tell(`Page ${picking + 1} is gone`, () => {
    if (desk.doc?.id === doc?.id) void putPages(desk.pages.toSpliced(picking, 0, pages[picking]));
  });
}
/** Another page to pick the order of. What was picked on this one is kept. */
export function pickPage(number: number) {
  if (!desk.pages[number]) return;
  keepPicks();
  set({ picking: number });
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
  if (desk.picking === null) return;
  const { page, reading } = desk.pages[desk.picking];
  const headers = new Headers();
  desk.pages.forEach((one) => headers.add(one.page));
  setReading(desk.picking, withoutHeaders(page, readingOf(page, reading.comic), headers.on(page)));
}
/** Only what is in a box that was drawn, or that as well. */
export function drawBox(box: Box) {
  if (desk.picking === null) return;
  const { page, reading } = desk.pages[desk.picking];
  setReading(desk.picking, withBox(page, reading, box));
  // A box is about this page, unless someone says otherwise.
  setForAll(false);
}
export const setForAll = (isForAll: boolean) => set({ isForAll });

/**
 * Reads pictures as a comic, from the left or the right, or as pages with columns. It counts for all of them,
 * except for the ones whose order someone picked by hand.
 */
export function setComic(comic: Comic | undefined) {
  const { doc, picking, pages: old } = desk;
  if (!doc || picking === null) return;
  changedTo = { doc: doc.id, kind: comic ? 'comic' : 'page' };
  const isByHand = ({ page, reading }: OpenPage) =>
    String(reading.order) !== String(readingOf(page, reading.comic).order);
  const pages = old.map((one, at) =>
    at === picking || (one.reading.comic !== comic && !isByHand(one))
      ? { ...one, reading: readingOf(one.page, comic) }
      : one,
  );
  set({ pages });
  pages.forEach((one, at) => one !== old[at] && keep(doc.id, at, one));
}
export function clearPicks() {
  if (desk.picking !== null) setReading(desk.picking, { ...desk.pages[desk.picking].reading, order: [] });
}
function setReading(number: number, reading: Reading) {
  set({ pages: desk.pages.map((one, at) => (at === number ? { ...one, reading } : one)) });
}

export function startPicking(number: number) {
  narrator.pause();
  set({ picking: number, isForAll: desk.pages[number]?.reading.picked !== 'page' });
}
/** Reads the page in the order that was picked. */
export function finishPicking() {
  const { picking, doc } = desk;
  if (picking === null || !doc) return;
  keepPicks();
  const { pages } = desk;
  const lines = asSaid(linesOfPages(pages));
  set({ picking: null, lines, before: null, selected: null });
  narrator.open(lines, doc.title);
  if (readingIn === doc.id) narrator.extend(lines, true);
  const first = (lines as PageLine[]).findIndex(({ spots }) => spots[0]?.page === picking);
  if (first >= 0) narrator.playFrom(first);
}
const keep = (id: string, number: number, { reading }: OpenPage) =>
  void keepSafe(`reading ${id} ${number}`, () => library.setReading(id, number, reading));
/** Keeps the order that was picked, also for the pages after it when that is on. */
function keepPicks() {
  const { doc, picking, pages: old, isForAll } = desk;
  if (!doc || picking === null) return;
  const { reading } = old[picking];
  const headers = new Headers();
  old.forEach(({ page }) => headers.add(page));
  // An order that would have been guessed says nothing new about the other pages.
  const isGuess = String(guessFor(old[picking].page, headers).order) === String(reading.order);
  const isShared = isForAll && !reading.comic && !isGuess;
  setReading(picking, { ...reading, picked: isShared ? 'after' : 'page' });
  const pages = isShared ? pickForRest(desk.pages, picking) : desk.pages;
  set({ pages });
  pages.forEach((one, number) => one !== old[number] && keep(doc.id, number, one));
}

// ---- Up next

/** True when what comes in now has to wait for what is being read. */
const isLater = () =>
  !!desk.doc &&
  ((isSending && hasOpened) ||
    ((isSending || desk.pasteMode === 'next') && narrator.now.status === 'playing'));

function setNext(next: string[]) {
  set({ next });
  void keepSetting('next', JSON.stringify(next));
}
async function addNext(doc: Doc) {
  set({ busy: null });
  setNext([...desk.next, doc.id]);
  await refresh();
  tell(`“${doc.title}” is up next${desk.next.length > 1 ? `, as number ${desk.next.length}` : ''}`, () =>
    setNext(desk.next.filter((id) => id !== doc.id)),
  );
}
/** Puts something from Recent at the end of what is up next, or takes it out. */
export const toggleNext = (id: string) =>
  setNext(desk.next.includes(id) ? desk.next.filter((one) => one !== id) : [...desk.next, id]);

/** The next one that is still there begins by itself. */
narrator.onEnd = () => {
  const next = desk.next.filter((id) => desk.recent.some((doc) => doc.id === id) && id !== desk.doc?.id);
  if (next.length === 0) return null;
  const [first, ...rest] = next;
  setNext(rest);
  return openDoc(first, false).then((isOpen) => {
    // One whose columns weren't tapped yet has to wait for that.
    if (!isOpen || desk.picking !== null) return false;
    narrator.play();
    return true;
  });
};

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
  if (desk.next.includes(id)) setNext(desk.next.filter((one) => one !== id));
  const lines = linesNow({ ...desk, doc, sections, pages });
  const isUnpicked =
    doc.kind === 'pages' && pages[0]?.reading.order.length === 0 && pages[0].reading.areas.length > 0;
  set({ doc, sections, pages, lines, picking: isUnpicked ? 0 : null, before: null, selected: null });
  const place = findPlace(lines, doc.place, doc.done);
  narrator.open(lines, doc.title, place.line, place.word);
  soundFor(id);
  // It isn't over after the pages there are, when more have to be read in.
  const isMore = !!doc.source && pages.length < doc.total;
  if (isMore) narrator.extend(lines, true);
  if (isShown) show('/read');
  await library.touch(id);
  await refresh();
  if (isMore) void finishReading(doc, pages.length);
  return true;
}

/** The app was closed before all pages were read in. */
async function finishReading({ id, source: name }: Doc, from: number) {
  const folder = folderOf(id);
  const file = keptFile(folder, name!);
  const opened = file ? await pageReader.openPdf(file, folder).catch(() => null) : null;
  if (opened) await readOn(id, opened, from);
  else if (desk.doc?.id === id) narrator.extend(desk.lines);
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
  await keepSafe(`deleted ${doc.id}`, () => library.setDeleted(doc.id, true));
  await refresh();
  tell('Deleted. It waits under Settings.', () => void bringDoc(doc.id));
}
/** Back from the page of deleted texts. */
export async function bringDoc(id: string): Promise<void> {
  await keepSafe(`deleted ${id}`, () => library.setDeleted(id, false));
  await refresh();
}
/** Takes deleted texts away for good, with their files. */
export async function dropForGood(ids: string[]): Promise<void> {
  await library.dropForGood(ids);
  for (const id of ids) {
    dropFolder(id);
    never.delete(id);
    ownSounds.delete(id);
    for (const name of [neverKey(id), soundKey(id)]) await library.dropSetting(name);
  }
  if (desk.pins.some((id) => ids.includes(id))) setPins(desk.pins.filter((id) => !ids.includes(id)));
}

function setPins(pins: string[]) {
  set({ pins });
  void keepSetting('pins', JSON.stringify(pins));
}
/** Keeps a text on top of Recent, or lets it go. */
export const turnPin = (id: string) =>
  setPins(desk.pins.includes(id) ? desk.pins.filter((one) => one !== id) : [id, ...desk.pins]);

function closeDoc() {
  turn += 1;
  narrator.close();
  set({ doc: null, sections: [], pages: [], lines: [], picking: null, before: null, selected: null });
  soundFor(null);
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
export async function readCopied(isAdding = false, onText?: (text: string) => void): Promise<void> {
  const text = await getStringAsync().catch(() => '');
  if (text.trim() && onText) onText(text);
  else if (text.trim()) await takeText(text, undefined, isAdding);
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
    if (files.length > 0) await takeFiles(files);
    else if (text && !(url && text.length < 300))
      await takeFromShare(() => takeText(text, title ?? undefined));
    else if (url) await takeFromShare(() => takeAddress(url));
  }
}

/** A link that opens the app, or a file that another app sent. False for any other link. */
export function takeLink(link: string): boolean {
  if (pcLinkIn(link)) {
    void connectPc(link);
    return true;
  }
  if (link.startsWith('file://')) {
    if (isHanded(link)) void takeFile(link, decodeURIComponent(link.split('/').at(-1) ?? ''));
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
  if (text && text.length >= 300) void takeFromShare(() => takeText(text));
  else if (url) void takeFromShare(() => takeAddress(url));
  else if (text) void takeFromShare(() => takeText(text));
  else void lookForShared();
  return true;
}
