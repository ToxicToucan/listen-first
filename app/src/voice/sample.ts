/**
 * Plays a voice's own sample, so it can be heard before its download, and the sounds of a deck.
 *
 * All samples share one player, so two can never sound at once. A player that is only removed plays on for a while.
 */

import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { useSyncExternalStore } from 'react';

let player: AudioPlayer | null = null;
let playing: number | string | null = null;
const listeners = new Set<() => void>();

function setPlaying(sample: number | string | null) {
  if (playing === sample) return;
  playing = sample;
  listeners.forEach((listener) => listener());
}

function open(): AudioPlayer {
  // Without this, pausing switches the sound of the whole app off a moment later, and with it what started since.
  const made = createAudioPlayer(null, { keepAudioSessionActive: true });
  made.addListener('playbackStatusUpdate', ({ didJustFinish }) => {
    if (didJustFinish) setPlaying(null);
  });
  return made;
}

/** Starts a sample in place of the one that is heard. The one that is heard stops. */
export function turnSample(sample: number | string): void {
  if (playing === sample) return stopSample();
  player ??= open();
  player.pause();
  player.replace(sample);
  player.play();
  setPlaying(sample);
}

export function stopSample(): void {
  if (playing === null) return;
  player?.pause();
  setPlaying(null);
}

const onSample = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/** The sample that is heard now. */
export const useSample = () => useSyncExternalStore(onSample, () => playing);
