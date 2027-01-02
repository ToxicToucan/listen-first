/** The French words of the text that is open, or of one page of it, and what each is marked as. */

import { useEffect, useMemo } from 'react';

import { usefulFirst, wordsOn } from '@/domain/known';
import { linesOnPage, partOf } from '@/domain/text';
import { openBooks } from '@/state/browsing';
import { marksNow, ranksNow, readStudy } from '@/state/study';

import { useDesk, useNarrationPart } from './use-desk';
import { useBrowsing, useDeck, useStudy } from './use-store';

export function usePageWords(isWhole: boolean) {
  const { lines } = useDesk();
  const { books } = useBrowsing();
  const { words: kept } = useStudy();
  const { all: decks } = useDeck();
  // Another line of the same page changes nothing.
  const first = useNarrationPart(({ line }) =>
    lines.findIndex((one) => lines[line] && partOf(one) === partOf(lines[line])),
  );
  useEffect(() => {
    void openBooks();
    void readStudy();
  }, []);
  const french = useMemo(
    () =>
      (isWhole ? lines : linesOnPage(lines, first)).filter(
        ({ language, isSkipped }) => language === 'fr' && !isSkipped,
      ),
    [lines, first, isWhole],
  );
  const found = useMemo(() => {
    if (!books) return null;
    const all = wordsOn(
      french.map(({ text }) => text),
      books.dictionary,
      marksNow(kept),
    );
    const ranks = ranksNow(decks);
    return { ...all, words: usefulFirst(all.words, (base) => ranks.get(base)) };
  }, [french, books, kept, decks]);
  return { french, found, dictionary: books?.dictionary ?? null };
}
