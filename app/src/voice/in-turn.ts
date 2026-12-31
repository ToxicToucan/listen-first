/**
 * Lines are asked for ahead, all at once. A voice makes one at a time, so they have to go in the order they
 * were asked for, or the line after next is made first and the reader waits for the next one.
 */

import type { VoiceSource } from './source';

export function inTurn(say: VoiceSource['say']): VoiceSource['say'] {
  let last: Promise<unknown> = Promise.resolve();
  return async function* (text, voice, signal) {
    const before = last;
    let done = () => {};
    last = new Promise<void>((resolve) => (done = resolve));
    try {
      await before;
      if (!signal.aborted) yield* say(text, voice, signal);
    } finally {
      done();
    }
  };
}
