/** Looks through all texts, one after another, and shows what it found so far. */

import { searchIn, type Found } from '@/domain/search';
import { library } from '@/storage/library';

import { getDesk, jumpTo, openDoc, tell } from './desk';
import { store } from './store';

export const search = store<{ asked: string; found: Found[]; isLooking: boolean; hasFailed: boolean }>({
  asked: '',
  found: [],
  isLooking: false,
  hasFailed: false,
});

/** Goes up with each search, so an old one stops. */
let round = 0;
/** Time for the finger and the page between two texts. */
const breath = () => new Promise((done) => setTimeout(done, 0));

export async function lookFor(asked: string): Promise<void> {
  const mine = ++round;
  const isAsking = asked.trim().length > 1;
  search.set({ asked, found: [], isLooking: isAsking, hasFailed: false });
  if (!isAsking) return;
  // Someone may still be writing.
  await new Promise((done) => setTimeout(done, 250));
  try {
    for (const doc of mine === round ? await library.all() : []) {
      const [sections, pages] = await Promise.all([library.sections(doc.id), library.pages(doc.id)]);
      if (mine !== round) return;
      const one = searchIn(doc, { sections, pages }, asked);
      if (one) search.set({ found: [...search.get().found, one] });
      await breath();
    }
    if (mine === round) search.set({ isLooking: false });
  } catch {
    if (mine === round) search.set({ isLooking: false, hasFailed: true });
  }
}
export const stopLooking = () => void (round += 1);

/** Opens a text, and reads from a place in it when one was tapped. */
export async function openFound({ doc }: Found, hit?: Found['hits'][number]): Promise<void> {
  if (!(await openDoc(doc.id))) return tell('That text isn’t there any more.');
  if (!hit) return;
  const line = getDesk().lines.findIndex(({ id }) => id === hit.id);
  if (line >= 0) jumpTo(line, hit.word);
}
