/** What a lesson is made of, and the short words that the units are written with. */

/** One sentence in French, piece by piece with what each piece is in English, and what it really means. */
export type Said = { kind: 'said'; pieces: { fr: string; en: string }[]; english: string; isApart: boolean };
/** A word, or a form of one. `sound` is a hint for English eyes, and only the voice has it right. */
export type WordRow = { fr: string; en: string; sound?: string };
/** What stands between *stars* in a text is French: the French voice says it, and a tap plays it. */
export type Note = 'text' | 'why' | 'watch' | 'remember';
export type Part = Said | { kind: 'words'; rows: WordRow[] } | { kind: Note; text: string };
export type Lesson = {
  /** The place that is kept hangs on it, so it never changes. */
  id: string;
  title: string;
  /** What you can do after it, in a line. */
  about: string;
  parts: Part[];
};
export type Unit = { title: string; about: string; lessons: Lesson[] };

/** French has a space before these, and a line may not be cut there. */
const spaced = (text: string) => text.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
/** Pieces as they stand in the sentence: "j’" and "-ce" have no space beside them. */
export const joined = (pieces: string[]): string =>
  pieces.reduce(
    (all, one) => (!all || /’$/.test(all) || /^[-.,]/.test(one) ? all + one : `${all} ${one}`),
    '',
  );

function take(french: string, literal: string, english: string, isApart: boolean): Said {
  const [fr, en] = [french, literal].map((text) => text.split('|').map((one) => one.trim()));
  if (fr.length !== en.length) throw new Error(`Not the same number of pieces: ${french}`);
  return { kind: 'said', pieces: fr.map((one, at) => ({ fr: spaced(one), en: en[at] })), english, isApart };
}
/** A sentence: French and its literal English, both cut with "|" at the same places, and then real English. */
export const say = (french: string, literal: string, english: string): Said =>
  take(french, literal, english, false);
/** The same, shown piece under piece. For the sentence that a lesson is about. */
export const apart = (french: string, literal: string, english: string): Said =>
  take(french, literal, english, true);

/** One word on each line: `French = English`, or `French = English = how it sounds`. */
export const words = (list: string): Part => ({
  kind: 'words',
  rows: list
    .trim()
    .split('\n')
    .map((line) => {
      const [fr, en, sound] = line.split('=').map((one) => one.trim());
      return { fr: spaced(fr), en, ...(sound && { sound }) };
    }),
});

const note =
  (kind: Note) =>
  (text: string): Part => ({ kind, text: text.trim().replace(/\s*\n\s*/g, ' ') });
export const text = note('text');
/** The reason for a rule. */
export const why = note('why');
/** What English speakers often get wrong. */
export const watch = note('watch');
/** A line that helps to keep it, with the meaning in it. */
export const remember = note('remember');
