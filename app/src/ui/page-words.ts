/** The French words on the page that is open, and what each is marked as. */

import { useEffect, useMemo } from 'react';

import { wordsOn } from '@/domain/known';
import { linesOnPage, partOf } from '@/domain/text';
import { openBooks } from '@/state/browsing';
import { marksNow, readStudy } from '@/state/study';

import { useDesk, useNarrationPart } from './use-desk';
import { useBrowsing, useStudy } from './use-store';

export function usePageWords() {
  const { lines } = useDesk();
  const { books } = useBrowsing();
  const { words: kept } = useStudy();
  // Another line of the same page changes nothing.
  const first = useNarrationPart(({ line }) =>
    lines.findIndex((one) => lines[line] && partOf(one) === partOf(lines[line])),
  );
  useEffect(() => {
    void openBooks();
    void readStudy();
  }, []);
  const french = useMemo(
    () => linesOnPage(lines, first).filter(({ language, isSkipped }) => language === 'fr' && !isSkipped),
    [lines, first],
  );
  const found = useMemo(
    () =>
      // The marks change with the words that are kept.
      books && kept
        ? wordsOn(
            french.map(({ text }) => text),
            books.dictionary,
            marksNow(),
          )
        : null,
    [french, books, kept],
  );
  return { french, found, dictionary: books?.dictionary ?? null };
}
