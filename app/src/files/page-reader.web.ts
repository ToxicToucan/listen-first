/** Reads PDFs in a browser, for trying the app on a computer. Photos need an iPhone. */

import { splitRows, type Page, type Row } from '@/domain/pages';

import type { PageReader } from './page-reader.types';

export const pageReader: PageReader = {
  async openPdf(file) {
    const pdf = await import('pdfjs-dist');
    pdf.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
    const document = await pdf.getDocument({ url: file }).promise;
    return {
      count: document.numPages,
      read: async (number) => {
        const page = await document.getPage(number + 1);
        const { width, height } = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: 2 });
        const canvas = window.document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvas, viewport }).promise;
        const { items } = await page.getTextContent();
        const rows = new Map<number, Row['words']>();
        for (const item of items) {
          if (!('str' in item) || !item.str.trim()) continue;
          const [, , , size, x, y] = item.transform as number[];
          const h = Math.abs(size) || item.height;
          const letter = item.width / item.str.length;
          const top = height - y - h * 0.82;
          const words = [...item.str.matchAll(/\S+/g)].map(({ index, 0: text }) => ({
            text,
            x: x + index * letter,
            y: top,
            w: text.length * letter,
            h,
          }));
          const key = [...rows.keys()].find((one) => Math.abs(one - y) < h * 0.3) ?? y;
          rows.set(key, [...(rows.get(key) ?? []), ...words]);
        }
        const all = [...rows.values()].map((words) => ({
          x: 0,
          y: 0,
          w: 0,
          h: Math.max(...words.map(({ h }) => h)),
          words,
        }));
        return { width, height, image: canvas.toDataURL('image/jpeg', 0.85), rows: splitRows(all) };
      },
    };
  },
  draw: () => Promise.resolve(),
  /** A browser can't find words on a picture. A test can put them in its storage, one page for each picture. */
  async openPhoto(file) {
    const saved = window.localStorage.getItem('words on photos');
    const pages = saved ? (JSON.parse(saved) as Omit<Page, 'image'>[]) : [];
    const [page, ...rest] = pages;
    if (!page) throw new Error('no reader');
    window.localStorage.setItem('words on photos', JSON.stringify(rest));
    return { count: 1, read: async () => ({ ...page, image: file }) };
  },
};
