/** Today's French: the lesson to go on with and the story that fits it. */

import { allLessons, course } from '@/domain/course';
import { stories } from '@/domain/course/stories';
import { goOnWith, isReached, storyFor } from '@/state/course';

jest.mock('@/storage/library', () => ({ library: {} }));

const day = 86_400_000;
const nobody = { last: null, done: [], heard: [] };
const [first] = stories;

test('someone new starts with the first lesson and the first story', () => {
  expect(goOnWith(nobody)).toBe(allLessons[0]);
  expect(storyFor(nobody, 0)).toBe(first);
  expect(stories.some((tale) => isReached(tale, nobody))).toBe(false);
});

test('a story waits until its lessons are behind someone', () => {
  const end = first.after.lessons.at(-1)!;
  const last = allLessons[allLessons.indexOf(end) + 1].id;
  expect(isReached(first, { ...nobody, last: end.id })).toBe(false);
  expect(isReached(first, { ...nobody, last: end.id, done: [end.id] })).toBe(true);
  // Who skips ahead doesn't have to finish what came before.
  expect(isReached(first, { ...nobody, last })).toBe(true);
});

test('a new story comes first, and each day has one when all were heard', () => {
  const all = {
    last: allLessons.at(-1)!.id,
    done: course.flatMap(({ lessons }) => lessons.map(({ id }) => id)),
  };
  const ids = stories.map(({ id }) => id);
  expect(storyFor({ ...all, heard: [] }, 0)).toBe(stories.at(-1));
  expect(storyFor({ ...all, heard: ids.filter((id) => id !== ids[2]) }, 0)).toBe(stories[2]);
  const days = ids.map((_, n) => storyFor({ ...all, heard: ids }, n * day).id);
  expect(new Set(days).size).toBe(ids.length);
});
