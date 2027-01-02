/**
 * The French course, from the first sound up. Each lesson only uses what came before it, and
 * `tests/course.test.ts` checks that. To add one, write it into its unit. To add a unit, name it in its level here.
 */

import { asking } from './asking';
import { comparing } from './comparing';
import { doing } from './doing';
import { firstWords } from './first-words';
import { numbers } from './numbers';
import { past } from './past';
import { sounds } from './sounds';
import { standingIn } from './standing-in';
import { talking } from './talking';
import { telling } from './telling';
import { things } from './things';
import { wishing } from './wishing';
import { before } from './before';
import { living } from './living';
import { feeling } from './feeling';
import { supposing } from './supposing';
import { joining } from './joining';
import { doneBy } from './doneby';
import { reporting } from './reporting';
import { voices } from './voices';
import { subtle } from './subtle';
import { society } from './society';
import { ownVoice } from './own-voice';
import { linked } from './linked';
import { finer } from './finer';
import { denser } from './denser';
import type { Lesson, Unit } from './build';

/** The units by level, as schools count them: A1 is the first steps, and B2 is at home in it. */
export const levels: { name: string; about: string; units: Unit[] }[] = [
  {
    name: 'A1',
    about: 'The ground floor: sounds, short sentences and an ordinary day',
    units: [sounds, firstWords, things, doing, asking, numbers],
  },
  {
    name: 'A2',
    about: 'Tell what happened, compare, give reasons and make plans',
    units: [standingIn, past, telling, comparing, wishing, talking],
  },
  {
    name: 'B1',
    about: 'Wishes, regrets, opinions, and stories with a before and an after',
    units: [before, living, feeling, supposing, joining, doneBy, reporting],
  },
  {
    name: 'B2',
    about: 'Finer shades: novels, debates, letters, jokes, and your own voice',
    units: [finer, subtle, linked, society, denser, voices, ownVoice],
  },
];
export const course: Unit[] = levels.flatMap(({ units }) => units);
export const allLessons: Lesson[] = course.flatMap(({ lessons }) => lessons);
export const lessonOf = (id: string | undefined) => allLessons.find((one) => one.id === id);
/** The one after it, or null after the last. */
export const lessonAfter = ({ id }: Lesson): Lesson | null =>
  allLessons[allLessons.findIndex((one) => one.id === id) + 1] ?? null;
