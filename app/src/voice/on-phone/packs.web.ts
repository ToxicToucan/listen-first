/** A browser can't run these voices the way the iPhone does. `?voices` in the address shows the list as if it could, to look at it. */
import type { PackState } from './pack-state';
import type { PackId } from './speakers';

const isShown = typeof location !== 'undefined' && location.search.includes('voices');
const states: Record<PackId, PackState> = isShown
  ? { kokoro: { kind: 'ready' }, phonon: { kind: 'loading', done: 0.43 }, pokka: { kind: 'absent' } }
  : { kokoro: { kind: 'none' }, phonon: { kind: 'none' }, pokka: { kind: 'none' } };
export const megabytesOf = (id: PackId) => ({ kokoro: 168, phonon: 96, pokka: 158 })[id];
export const onPacks = () => () => undefined;
export const packState = (id: PackId) => states[id];
export const packFolder = (_id: PackId): string | null => null;
export const stopPack = () => undefined;
export const getPack = () => Promise.resolve(false);
export const removePack = () => undefined;
export const placeOwnVoices = () => Promise.resolve();
export const dropOwnVoice = () => Promise.resolve(null);
