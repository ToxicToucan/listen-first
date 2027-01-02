/** Where someone is in the French course and its stories. Only what was opened last and finished: nothing is counted or tested. */

import { allLessons, lessonOf } from '@/domain/course';
import type { Lesson } from '@/domain/course/build';
import { stories, type Tale } from '@/domain/course/stories';
import { library } from '@/storage/library';

import { keepSetting } from './keep';
import { store } from './store';

/** `heard` has the stories that were heard to the end. */
export type Progress = { last: string | null; done: string[]; heard: string[] };
export const progress = store<Progress>({ last: null, done: [], heard: [] });

let reading: Promise<void> | null = null;
export const readProgress = () =>
  (reading ??= library.settings().then(
    ({ course: saved }) => {
      if (!saved) return;
      const { last = null, done = [], heard = [] } = JSON.parse(saved) as Partial<Progress>;
      const now = progress.get();
      progress.set({
        last: now.last ?? last,
        done: [...new Set([...done, ...now.done])],
        heard: [...new Set([...heard, ...now.heard])],
      });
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
export const storyHeard = ({ id }: Tale) => {
  const { heard } = progress.get();
  if (!heard.includes(id)) void keep({ heard: [...heard, id] }).catch(() => undefined);
};

/** The lesson to go on with: the last one that was open, or the first after it that isn't done. */
export function goOnWith({ last, done }: Pick<Progress, 'last' | 'done'>): Lesson {
  const open = lessonOf(last ?? undefined);
  if (!open) return allLessons[0];
  if (!done.includes(open.id)) return open;
  return allLessons.slice(allLessons.indexOf(open)).find(({ id }) => !done.includes(id)) ?? open;
}

/** If the lessons that a story needs are behind someone. */
export function isReached({ after }: Tale, { last, done }: Progress): boolean {
  const end = after.lessons.at(-1)!;
  const here = last ? allLessons.indexOf(goOnWith({ last, done })) : 0;
  return done.includes(end.id) || allLessons.indexOf(end) < here;
}
/**
 * The story for today: a new one as close to the lesson as there is, or the first one for someone who just began.
 * When all were heard, each day has another one to hear again.
 */
export function storyFor(progress: Progress, now: number): Tale {
  const reached = stories.filter((one) => isReached(one, progress));
  const fresh = reached.findLast(({ id }) => !progress.heard.includes(id));
  if (fresh) return fresh;
  return reached.length > 0 ? reached[Math.floor(now / 86_400_000) % reached.length] : stories[0];
}
