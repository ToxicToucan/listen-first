/** Gets the pages out of a PDF or a photo: a picture of each, and the words with their places. */

import type { Page } from '@/domain/pages';

export type OpenedPages = { count: number; read: (number: number) => Promise<Page> };
export type PageReader = {
  /** `folder` is where the pictures go. */
  openPdf(file: string, folder: string): Promise<OpenedPages>;
  /** `name` is for its picture, because a comic has many in one folder. */
  openPhoto(file: string, folder: string, name: string): Promise<OpenedPages>;
};
