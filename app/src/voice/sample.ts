/** Plays a voice's own sample, so it can be heard before its download. */

import { createAudioPlayer, type AudioPlayer } from 'expo-audio';

let playing: AudioPlayer | null = null;

export function playSample(sample: number): void {
  playing?.remove();
  playing = createAudioPlayer(sample);
  playing.play();
}
export function stopSample(): void {
  playing?.remove();
  playing = null;
}
