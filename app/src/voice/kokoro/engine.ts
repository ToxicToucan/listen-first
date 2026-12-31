/** Connects to Kokoro, from modules/kokoro. Null before iOS 18 and where the app was built without it. */

import { requireOptionalNativeModule, type NativeModule } from 'expo';

declare class KokoroEngine extends NativeModule {
  isSupported(): boolean;
  isInstalled(folder: string): boolean;
  prepare(folder: string): Promise<void>;
  warm(folder: string): Promise<void>;
  say(folder: string, numbers: number[], style: number[]): Promise<Uint8Array>;
  rest(): Promise<void>;
}
const found = requireOptionalNativeModule<KokoroEngine>('KokoroEngine');
export const engine = found?.isSupported() ? found : null;
