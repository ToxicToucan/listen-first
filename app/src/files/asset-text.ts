/** Reads a text file that comes with the app. */

import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';

export async function assetText(asset: number): Promise<string> {
  const { localUri, uri } = await Asset.fromModule(asset).downloadAsync();
  return new File(localUri ?? uri).text();
}
