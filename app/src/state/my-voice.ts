/** The owner says a sentence, and hears it next to the French voice. Nothing of it is judged, and only the last one is kept. */

import { betweenTimes } from '@/voice/take';
import { bytesPerSecond, sampleRate } from '@/voice/player.types';
import { spokenPart } from '@/domain/heard';
import type { Line } from '@/domain/text';
import { soundFiles } from '@/files/sound-files';

import { narrator } from './desk';
import { linesOfOne } from './one';
import { store } from './store';

type MyVoice = {
  step: 'quiet' | 'starting' | 'recording' | 'ending';
  /** What was recorded, and the sentence it is of. */
  take: { text: string; seconds: number; from: number; to: number } | null;
  problem: string | null;
};
export const myVoice = store<MyVoice>({ step: 'quiet', take: null, problem: null });

const file = 'me/me.m4a';
/** The name of what is played here. */
export const mySample = 'me';
/** The microphone stops by itself after this many seconds. */
const longest = 60;
let timer: ReturnType<typeof setTimeout> | undefined;
/** The page went away while the microphone was still starting. */
let isLeft = false;

export async function record(text: string): Promise<void> {
  if (myVoice.get().step !== 'quiet') return;
  // The voice would be in the recording.
  narrator.pause();
  narrator.hush();
  isLeft = false;
  myVoice.set({ step: 'starting', take: null, problem: null });
  const isOn = await soundFiles.record(file).catch(() => null);
  if (!isOn) {
    return myVoice.set({
      step: 'quiet',
      problem:
        isOn === false
          ? 'Alter Vox may not use the microphone. You can change that in the iPhone’s Settings.'
          : 'The microphone didn’t start. Another app may be using it.',
    });
  }
  myVoice.set({ step: 'recording' });
  if (isLeft) return endRecording(text);
  timer = setTimeout(() => void endRecording(text), longest * 1000);
}

export async function endRecording(text: string): Promise<void> {
  if (myVoice.get().step !== 'recording') return;
  clearTimeout(timer);
  myVoice.set({ step: 'ending' });
  const sound = await soundFiles
    .endRecord()
    .then(() => soundFiles.read(file, 0, longest + 1))
    .catch(() => new Uint8Array(0));
  const part = spokenPart(sound, sampleRate);
  if (isLeft) {
    soundFiles.drop(file);
    return myVoice.set({ step: 'quiet', take: null });
  }
  if (!part) return myVoice.set({ step: 'quiet', problem: 'Nothing was heard. Say it a little louder.' });
  myVoice.set({ step: 'quiet', take: { text, seconds: sound.length / bytesPerSecond, ...part } });
  playMine(text, 'me');
}

const mine = (text: string): Line | null => {
  const { take } = myVoice.get();
  if (take?.text !== text) return null;
  const { from, to } = take;
  return {
    id: `${mySample}:0`,
    para: mySample,
    text,
    // One long word, because when each was said isn't known.
    words: [{ from: 0, to: text.length, say: text }],
    language: 'fr',
    isHead: false,
    rest: 0,
    heard: { file, from, to, starts: [from], ends: [to] },
  };
};

/** The French first, and then the owner, or only one of them. */
export function playMine(text: string, what: 'me' | 'both') {
  const me = mine(text);
  if (!me) return;
  const french = linesOfOne(text, 'fr');
  const lines = what === 'me' ? [me] : [...french, me].map((line) => ({ ...line, rest: betweenTimes }));
  narrator.previewFrom(mySample, 0, (at) => lines[at] ?? null);
}

/** Another sentence, or the page is closed. The recording is gone then. */
export function leaveMyVoice(text: string) {
  isLeft = true;
  if (narrator.now.sample === mySample) narrator.hush();
  const { step } = myVoice.get();
  if (step === 'recording') return void endRecording(text);
  if (step === 'quiet') {
    if (myVoice.get().take) soundFiles.drop(file);
    myVoice.set({ take: null, problem: null });
  }
}
