/** A browser can't run Kokoro the way the iPhone does. */
import type { KokoroState } from './files';
export type { KokoroState };
export const megabytes = 0;
export const onKokoro = () => () => undefined;
const none: KokoroState = { kind: 'none' };
export const kokoroState = () => none;
export const kokoroFolder = (): string | null => null;
export const stopKokoro = () => undefined;
export const getKokoro = () => Promise.resolve(false);
export const removeKokoro = () => undefined;
