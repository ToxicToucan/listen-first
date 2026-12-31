/** Reads pages with modules/doc-pages, which uses Apple's PDFKit and Vision on the iPhone itself. */

import { requireOptionalNativeModule, type NativeModule } from 'expo';
import { Directory, File } from 'expo-file-system';

import { mendRows, splitRows, type Page, type Row } from '@/domain/pages';

import { pictureOf } from './pictures';
import type { PageReader } from './page-reader.types';

type Found = { width: number; height: number; rows: Row['words'][] };
declare class DocPages extends NativeModule {
  count(file: string): Promise<number>;
  /** Finds the words. */
  page(file: string, number: number): Promise<Found>;
  draw(file: string, number: number, picture: string): Promise<void>;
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

const pictureIn = (folder: string, name: string) => {
  const place = new Directory(folder);
  if (!place.exists) place.create({ intermediates: true });
  return new File(place, `${name}.jpg`);
};

export const pageReader: PageReader = {
  async openPdf(file, folder) {
    if (!native) throw new Error('no reader');
    const count = await native.count(file);
    return {
      count,
      read: async (number) => {
        const picture = pictureIn(folder, String(number + 1));
        return toPage(await native.page(file, number), picture);
      },
    };
  },
  async draw(image) {
    const picture = new File(pictureOf(image));
    const number = Number(/(\d+)\.jpg$/.exec(image)?.[1]) - 1;
    if (!native || picture.exists || !(number >= 0)) return;
    await native.draw(new File(picture.parentDirectory, 'source.pdf').uri, number, picture.uri);
  },
  async openPhoto(file, folder, name) {
    if (!native) throw new Error('no reader');
    const picture = pictureIn(folder, name);
    return { count: 1, read: async () => toPage(await native.photo(file, picture.uri), picture) };
  },
};
