/** Reads a whole file. */

import { File } from 'expo-file-system';

export const bytesOf = (file: string): Promise<Uint8Array> => new File(file).bytes();
