/** What a backup is: one file with the library, the pages and the voices of someone's own. */

export const backupEnding = 'altervox';
/** The names inside it. */
export const inside = { about: 'backup.json', library: 'library.db' };

export type About = {
  kind: 'alter-vox-backup';
  at: number;
  /** The number of the app that made it. */
  build: string;
  texts: number;
  words: number;
  marks: number;
  lessons: number;
  /** The sum of each file, so a broken one is found before anything is brought back. */
  sums: Record<string, number>;
};
/** What a backup would add to what is here. */
export type Adds = { texts: number; words: number; lessons: number };

export class NotABackup extends Error {}

const isCount = (value: unknown) => typeof value === 'number' && Number.isFinite(value) && value >= 0;
export function readAbout(text: string): About {
  let about: Partial<About> | null = null;
  try {
    about = JSON.parse(text) as Partial<About> | null;
  } catch {
    // Said below.
  }
  const counts = [about?.at, about?.texts, about?.words, about?.marks, about?.lessons];
  if (
    about?.kind !== 'alter-vox-backup' ||
    !counts.every(isCount) ||
    !about.sums ||
    typeof about.sums !== 'object'
  )
    throw new NotABackup('That isn’t a backup of Alter Vox.');
  return about as About;
}

/** Only files of a text or a voice, each in its own folder: "pages/1a2b3c4d/source.pdf". Nothing can get out of there. */
const pageFile = /^pages\/([\w-]+)\/(?!\.)[^/\\]+$/;
const voiceFile = /^own-voices\/[\w-]+\.safetensors$/;
export const textOf = (name: string): string | null => pageFile.exec(name)?.[1] ?? null;
export const isVoice = (name: string): boolean => voiceFile.test(name);
export const isInside = (name: string): boolean =>
  name === inside.library || isVoice(name) || textOf(name) !== null;

/** "Alter Vox 2027-01-02 1305.altervox": they sort by day, and two of one day don't get in each other's way. */
export function backupName(now: Date, isByItself = false): string {
  const two = (value: number) => String(value).padStart(2, '0');
  const date = `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
  return `Alter Vox ${isByItself ? 'auto ' : ''}${date} ${two(now.getHours())}${two(now.getMinutes())}.${backupEnding}`;
}

/** Only such a file is ever taken away again. One that someone saved or named by hand stays. */
const ownName = /^Alter Vox auto \d{4}-\d\d-\d\d \d{4}\.altervox$/;
export const keptCopies = 3;
/** The copies that are one too many, now that the newest is there. Their names sort by day. */
export const oldCopies = (names: string[]): string[] =>
  names
    .filter((name) => ownName.test(name))
    .sort()
    .slice(0, -keptCopies);

export const isSameDay = (one: number, other: number): boolean =>
  new Date(one).toDateString() === new Date(other).toDateString();

const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
/** "Jan 2 at 1:05 PM" */
export function whenOf(at: number): string {
  const date = new Date(at);
  const [hours, minutes] = [date.getHours(), String(date.getMinutes()).padStart(2, '0')];
  return `${months[date.getMonth()]} ${date.getDate()} at ${hours % 12 || 12}:${minutes} ${hours < 12 ? 'AM' : 'PM'}`;
}

const many = (count: number, one: string, more = `${one}s`) =>
  `${count.toLocaleString('en')} ${count === 1 ? one : more}`;
/** "34 texts, 1 kept word and 12 lessons", without what there is none of. */
export function listOf({ texts, words, marks = 0, lessons }: Adds & { marks?: number }): string {
  const all = [
    texts > 0 && many(texts, 'text'),
    marks > 0 && many(marks, 'mark'),
    words > 0 && many(words, 'kept word'),
    lessons > 0 && many(lessons, 'finished lesson'),
  ].filter((one) => one !== false);
  return all.length > 1 ? `${all.slice(0, -1).join(', ')} and ${all.at(-1)}` : (all[0] ?? '');
}
