/** Reads pages with modules/doc-pages, which uses Apple's PDFKit and Vision on the iPhone itself. */

import { requireOptionalNativeModule, type NativeModule } from 'expo';
import { Directory, File } from 'expo-file-system';

import { mendRows, splitRows, type Page, type Row } from '@/domain/pages';

import type { PageReader } from './page-reader.types';

type Found = { width: number; height: number; rows: Row['words'][] };
declare class DocPages extends NativeModule {
  count(file: string): Promise<number>;
  page(file: string, number: number, picture: string): Promise<Found>;
  photo(file: string, picture: string): Promise<Found>;
}
const native = requireOptionalNativeModule<DocPages>('DocPages');

const toPage = ({ width, height, rows }: Found, picture: File): Page => ({
  width,
  height,
  // Only the name: iOS moves the app's folder with every update.
  image: `${picture.parentDirectory.name}/${picture.name}`,
  rows: mendRows(
    splitRows(rows.map((words) => ({ x: 0, y: 0, w: 0, h: Math.max(...words.map(({ h }) => h)), words }))),
  ),
});

const pictureIn = (folder: string, number: number) => {
  const place = new Directory(folder);
  if (!place.exists) place.create({ intermediates: true });
  return new File(place, `${number + 1}.jpg`);
};

export const pageReader: PageReader = {
  async openPdf(file, folder) {
    if (!native) throw new Error('no reader');
    const count = await native.count(file);
    return {
      count,
      read: async (number) => {
        const picture = pictureIn(folder, number);
        return toPage(await native.page(file, number, picture.uri), picture);
      },
    };
  },
  async openPhoto(file, folder) {
    if (!native) throw new Error('no reader');
    const picture = pictureIn(folder, 0);
    return { count: 1, read: async () => toPage(await native.photo(file, picture.uri), picture) };
  },
};
