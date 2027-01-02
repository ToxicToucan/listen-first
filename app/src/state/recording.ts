/** Takes in a recording: keeps its sound, finds out when each word is said, and opens it beside its text. */

import { randomUUID } from 'expo-crypto';

import { paragraphsHeard, shareSaid, timedWords, type HeardWord } from '@/domain/heard';
import { sectionLines, type Section } from '@/domain/doc';
import type { Language } from '@/domain/language';
import { lettersOf } from '@/domain/letters';
import { articleIn, wordFileIn } from '@/domain/markup';
import { paragraphsOf } from '@/domain/text';
import { bytesOf } from '@/files/bytes';
import { soundFiles } from '@/files/sound-files';

import { adding, isSound, noAdding } from './adding';
import { openRecording } from './desk';

/** With less of the text in the recording than this, it is another text. */
const least = 0.2;

/** What was done already, so another text doesn't start all over. */
let kept: { file: string; doc: string; section: string; name: string; seconds: number } | null = null;
let heard: { doc: string; language: Language; words: HeardWord[] } | null = null;
/** Goes up when it is stopped, so a late answer doesn't count. */
let turn = 0;

export function takeOwnText(text: string, name = 'Pasted text') {
  const words = timedWords(text);
  const paragraphs = words ? paragraphsHeard(words) : paragraphsOf(text);
  if (paragraphs.length === 0) return adding.set({ problem: 'There is no text in that.' });
  adding.set({ text: { name, paragraphs, words }, problem: null, isOther: false });
}

/** A recording, its text, or both at once. */
export async function takeParts(files: { file: string; name: string; type?: string }[]): Promise<void> {
  adding.set({ waiting: [] });
  for (const { file, name, type } of files) {
    if (isSound(name, type)) {
      stopRecording();
      adding.set({ sound: { file, name }, problem: null, isOther: false });
      continue;
    }
    try {
      const bytes = await bytesOf(file);
      if (/\.docx$/i.test(name))
        adding.set({
          text: { name, paragraphs: wordFileIn(bytes), words: null },
          problem: null,
          isOther: false,
        });
      else if (/\.x?html?$/i.test(name))
        adding.set({
          text: { name, paragraphs: articleIn(lettersOf(bytes)).paragraphs, words: null },
          problem: null,
          isOther: false,
        });
      else if (/\.(?:pdf|epub|docx?|pages|rtf|jpe?g|png|heic)$/i.test(name))
        adding.set({ problem: 'The text has to be a text, Word or subtitle file. You can also paste it.' });
      else takeOwnText(lettersOf(bytes), name);
    } catch {
      adding.set({ problem: 'That text didn’t open. You can also paste it.' });
    }
  }
}

/** True when it is open. */
export async function makeRecording(): Promise<boolean> {
  const { sound, text, language } = adding.get();
  if (!sound || adding.get().step !== 'pick') return false;
  const mine = ++turn;
  const isStill = () => mine === turn;
  const onPart = (share: number) => isStill() && adding.set({ share });
  adding.set({ step: 'keep', share: 0, problem: null, isOther: false });
  try {
    if (kept?.file !== sound.file) {
      dropKept();
      const [doc, section] = [randomUUID(), randomUUID().slice(0, 8)];
      const name = `${doc}/${section}.m4a`;
      const seconds = await soundFiles.keep(sound.file, name, onPart);
      if (!isStill()) {
        soundFiles.drop(name);
        return false;
      }
      kept = { file: sound.file, doc, section, name, seconds };
    }
    const { doc, section: id, name: file, seconds } = kept;
    let words = text?.words ?? null;
    if (!words) {
      if (heard?.doc !== doc || heard.language !== language) {
        adding.set({ step: 'hear', share: 0 });
        if ((await soundFiles.hearing(language)) === 'never') throw new CantHear();
        const found = await soundFiles.hear(file, language, onPart);
        if (!isStill()) return false;
        heard = { doc, language, words: found };
      }
      words = heard.words;
    }
    if (words.length === 0) {
      adding.set({
        step: 'pick',
        problem: `No ${language === 'fr' ? 'French' : 'English'} was heard in it.`,
      });
      return false;
    }
    const paragraphs = text?.paragraphs ?? paragraphsHeard(words);
    const title = titleFor(sound.name);
    const section: Section = { id, title, paragraphs, recording: { file, seconds, words } };
    if (text && shareSaid(sectionLines(section)) < least) {
      adding.set({
        step: 'pick',
        problem: 'Hardly anything of that text is said in the recording.',
        isOther: true,
      });
      return false;
    }
    // From here on the library has it.
    kept = null;
    heard = null;
    await openRecording(doc, section);
    adding.set(noAdding);
    return true;
  } catch (error) {
    if (!isStill()) return false;
    adding.set({
      step: 'pick',
      problem:
        error instanceof CantHear
          ? 'This iPhone can’t find the words in a recording by itself. Subtitles (SRT or VTT) as the text work on any.'
          : adding.get().step === 'keep'
            ? 'The sound of that file can’t be opened.'
            : 'Writing it down didn’t work. The first time it needs internet, to get Apple’s words for this language.',
    });
    return false;
  }
}
class CantHear extends Error {}

const titleFor = (name: string) =>
  name
    .replace(/\.[a-z0-9]+$/i, '')
    .replace(/_+/g, ' ')
    .trim() || 'A recording';

/** What was heard stands in for the text. */
export function takeWhatWasHeard(): Promise<boolean> {
  adding.set({ text: null });
  return makeRecording();
}

export function stopRecording() {
  turn += 1;
  if (adding.get().step === 'hear') soundFiles.stopHearing();
  adding.set({ step: 'pick', share: 0 });
}
function dropKept() {
  if (kept) soundFiles.drop(kept.name);
  kept = null;
  heard = null;
}
/** The page is closed, so nothing waits for it any more. */
export function leaveRecording() {
  stopRecording();
  dropKept();
  adding.set(noAdding);
}
