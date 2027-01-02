/** Reads a text file that comes with the app, in a browser. */

import { Asset } from 'expo-asset';

export const assetText = async (asset: number): Promise<string> =>
  (await fetch(Asset.fromModule(asset).uri)).text();
