/** Recordings in a browser. They are gone when the page is closed, and what is said in them is made up. */

import { madeUpWords } from './made-up-words';
import type { SoundFiles } from './sound-files.types';

/** The same as in voice/player.types, which comes after this folder. */
const sampleRate = 24_000;
const kept = new Map<string, Int16Array>();

let endRecord = async () => {};

export const soundFiles: SoundFiles = {
  async keep(file, name) {
    const bytes = await (await fetch(file)).arrayBuffer();
    // It decodes to the rate of its context.
    const sound = await new OfflineAudioContext(1, 1, sampleRate).decodeAudioData(bytes);
    const channel = sound.getChannelData(0);
    kept.set(
      name,
      Int16Array.from(channel, (one) => Math.max(-1, Math.min(1, one)) * 32_767),
    );
    return sound.duration;
  },
  drop: (name) => void kept.delete(name),
  async read(name, from, to) {
    const part = kept.get(name)?.slice(Math.floor(from * sampleRate), Math.floor(to * sampleRate));
    return part ? new Uint8Array(part.buffer) : new Uint8Array(0);
  },
  hearing: async () => 'ready',
  hear: async () => madeUpWords,
  stopHearing: () => undefined,
  async record(name) {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true }).catch(() => null);
    if (!stream) return false;
    const recorder = new MediaRecorder(stream);
    const parts: Blob[] = [];
    recorder.ondataavailable = ({ data }) => parts.push(data);
    const isOver = new Promise<void>((done) => (recorder.onstop = () => done()));
    recorder.start();
    endRecord = async () => {
      recorder.stop();
      await isOver;
      stream.getTracks().forEach((track) => track.stop());
      const file = URL.createObjectURL(new Blob(parts));
      await soundFiles.keep(file, name, () => undefined);
      URL.revokeObjectURL(file);
    };
    return true;
  },
  endRecord: () => endRecord(),
};
