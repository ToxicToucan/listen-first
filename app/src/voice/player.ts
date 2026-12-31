/** The player of the iPhone, from modules/stream-player. */

import { requireOptionalNativeModule, type NativeModule } from 'expo';

import type { Player, PlayerPlace } from './player.types';

declare class StreamPlayer extends NativeModule<{ onMoved: () => void; onLost: () => void }> {
  clear(): void;
  add(line: number, samples: Uint8Array, from: number): void;
  setSpeed(times: number): void;
  place(): PlayerPlace | null;
}
const native = requireOptionalNativeModule<StreamPlayer>('StreamPlayer');

const listen = (event: 'onMoved' | 'onLost') => (listener: () => void) => {
  const listening = native?.addListener(event, listener);
  return () => listening?.remove();
};

export const player: Player = {
  clear: () => native?.clear(),
  add: (line, samples, from) => native?.add(line, samples, from),
  setSpeed(times) {
    native?.setSpeed(times);
    return true;
  },
  place: () => native?.place() ?? null,
  onMoved: listen('onMoved'),
  onLost: listen('onLost'),
};
