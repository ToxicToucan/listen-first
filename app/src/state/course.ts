/** Where someone is in the French course. Only which lessons were opened last and finished: nothing is counted or tested. */

import { allLessons, lessonOf } from '@/domain/course';
import type { Lesson } from '@/domain/course/build';
import { library } from '@/storage/library';

import { keepSetting } from './keep';
import { store } from './store';

export type Progress = { last: string | null; done: string[] };
export const progress = store<Progress>({ last: null, done: [] });

let reading: Promise<void> | null = null;
export const readProgress = () =>
  (reading ??= library.settings().then(
    ({ course: saved }) => {
      if (!saved) return;
      const { last = null, done = [] } = JSON.parse(saved) as Partial<Progress>;
      const now = progress.get();
      progress.set({ last: now.last ?? last, done: [...new Set([...done, ...now.done])] });
    },
    () => void (reading = null),
  ));

async function keep(change: Partial<Progress>) {
  progress.set(change);
  // What was finished before has to be there, or it would be written over.
  await readProgress();
  await keepSetting('course', JSON.stringify(progress.get()));
}
export const lessonOpened = ({ id }: Lesson) => {
  if (progress.get().last !== id) void keep({ last: id }).catch(() => undefined);
};
export const lessonDone = ({ id }: Lesson) => {
  const { done } = progress.get();
  if (!done.includes(id)) void keep({ done: [...done, id] }).catch(() => undefined);
};

/** The lesson to go on with: the last one that was open, or the first after it that isn't done. */
export function goOnWith({ last, done }: Progress): Lesson {
  const open = lessonOf(last ?? undefined);
  if (!open) return allLessons[0];
  if (!done.includes(open.id)) return open;
  return allLessons.slice(allLessons.indexOf(open)).find(({ id }) => !done.includes(id)) ?? open;
}
