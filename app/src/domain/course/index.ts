/**
 * The French course, from the first sound up. Each lesson only uses what came before it, and
 * `tests/course.test.ts` checks that. To add one, write it into its unit. To add a unit, name it here.
 */

import { asking } from './asking';
import { doing } from './doing';
import { firstWords } from './first-words';
import { past } from './past';
import { sounds } from './sounds';
import { standingIn } from './standing-in';
import { things } from './things';
import type { Lesson, Unit } from './build';

export const course: Unit[] = [sounds, firstWords, things, doing, asking, standingIn, past];
export const allLessons: Lesson[] = course.flatMap(({ lessons }) => lessons);
export const lessonOf = (id: string | undefined) => allLessons.find((one) => one.id === id);
/** The one after it, or null after the last. */
export const lessonAfter = ({ id }: Lesson): Lesson | null =>
  allLessons[allLessons.findIndex((one) => one.id === id) + 1] ?? null;
