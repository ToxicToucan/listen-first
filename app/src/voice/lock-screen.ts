/** The buttons on the lock screen and on headphones, from modules/listen-controls. Null without it. */

import { requireOptionalNativeModule, type NativeModule } from 'expo';

export type ListenCommand = 'play' | 'pause' | 'toggle' | 'forward' | 'back';

declare class ListenControls extends NativeModule<{
  onCommand: (event: { command: ListenCommand }) => void;
}> {
  /** `done` and `all` are seconds at the usual speed. */
  playing(title: string, done: number, all: number, speed: number): Promise<void>;
  moved(done: number, all: number, speed: number): Promise<void>;
  paused(title: string, done: number, all: number): Promise<void>;
  /** The seconds that its two arrows skip. */
  setSkip(seconds: number): Promise<void>;
  stopped(): Promise<void>;
}
export const lockScreen = requireOptionalNativeModule<ListenControls>('ListenControls');
