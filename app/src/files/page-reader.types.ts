/** Gets the pages out of a PDF or a photo: a picture of each, and the words with their places. */

import type { Page } from '@/domain/pages';

export type OpenedPages = { count: number; read: (number: number) => Promise<Page> };
export type PageReader = {
  /** `folder` is where the pictures go. */
  openPdf(file: string, folder: string): Promise<OpenedPages>;
  /** Draws the picture of a PDF's page, when it isn't there yet. `image` is its name in the page's record. */
  draw(image: string): Promise<void>;
  /** `name` is for its picture, because a comic has many in one folder. */
  openPhoto(file: string, folder: string, name: string): Promise<OpenedPages>;
};
