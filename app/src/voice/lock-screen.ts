/** The buttons on the lock screen and on headphones, from modules/listen-controls. Null without it. */

import { requireOptionalNativeModule, type NativeModule } from 'expo';

export type ListenCommand = 'play' | 'pause' | 'toggle' | 'forward' | 'back';

declare class ListenControls extends NativeModule<{
  onCommand: (event: { command: ListenCommand }) => void;
}> {
  playing(title: string): Promise<void>;
  paused(title: string): Promise<void>;
  stopped(): Promise<void>;
}
export const lockScreen = requireOptionalNativeModule<ListenControls>('ListenControls');
