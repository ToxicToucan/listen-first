/** What someone said in a recording of the owner, in the place of a voice. It is there at once, and its words have their times. */

import { soundFiles } from '@/files/sound-files';

import type { VoiceSource } from './source';

export const recorded: VoiceSource = {
  async *say(_text, _voice, signal, line) {
    const heard = line?.heard;
    if (!heard) throw new Error('That isn’t in the recording.');
    const sound = await soundFiles.read(heard.file, heard.from, heard.to);
    if (signal.aborted) return;
    if (sound.length === 0) throw new Error('The recording is gone.');
    // What was left out of a part has no time, so the light starts on its first word.
    const starts = line.words.flatMap(({ say }, word) =>
      say ? [{ word, from: Math.max(0, heard.starts[word] - heard.from) }] : [],
    );
    yield { starts };
    yield { sound };
  },
  prepare: () => Promise.resolve(),
};
