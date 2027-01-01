/**
 * Keeps a long list quick. A list only knows how high the rows are that it has drawn, and it would go through a
 * whole book to get to its last chapter. So far into a text it starts near the place, and what is before comes
 * with a scroll up.
 */

import { useState } from 'react';

/** A jump over more rows than this starts the list again at that place. */
const far = 40;
/** The first row when the list starts at a place, with a few above it. */
const startFor = (at: number) => (at < far ? 0 : at - 8);
const keepsPlace = { minIndexForVisible: 0 };

/** Which part of the rows is in the list, when `active` is the one that is read. */
export function useListPart(active: number, isFollowing: boolean) {
  const [part, setPart] = useState(() => ({ active, start: startFor(active), number: 0 }));
  if (isFollowing && part.active !== active) {
    const isFar = Math.abs(active - part.active) >= far || active < part.start;
    setPart(
      isFar
        ? { active, start: startFor(active), number: part.number + 1 }
        : { active, start: part.start, number: part.number },
    );
  }
  const { start, number } = part;
  return {
    start,
    /** The key of the list: a new one starts it again. */
    number,
    addAbove: () => {
      if (start > 0) setPart({ ...part, start: Math.max(0, start - far) });
    },
    /** What comes in above doesn't move what is being looked at. */
    keepsPlace: start > 0 ? keepsPlace : undefined,
  };
}
