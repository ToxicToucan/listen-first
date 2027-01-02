/** One lesson of the French course. It can be read, tapped word by word, or heard from start to end. */

import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';

import { allLessons, lessonAfter, lessonOf } from '@/domain/course';
import type { Lesson } from '@/domain/course/build';
import { lessonDone, lessonOpened } from '@/state/course';
import { LessonView } from '@/ui/lesson-view';
import { Page } from '@/ui/page';
import { Key, Words } from '@/ui/parts';
import { useTheme } from '@/ui/theme';

export default function LessonPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const lesson = lessonOf(id);
  if (!lesson) return <Page title="No lesson here">{null}</Page>;
  return <Open key={lesson.id} lesson={lesson} />;
}

function Open({ lesson }: { lesson: Lesson }) {
  const theme = useTheme();
  const number = allLessons.indexOf(lesson) + 1;
  const next = lessonAfter(lesson);
  useEffect(() => lessonOpened(lesson), [lesson]);
  return (
    <LessonView
      lesson={lesson}
      said={`Lesson ${number} of ${allLessons.length}`}
      onHeard={() => lessonDone(lesson)}>
      {next ? (
        <Key
          label={`Next: ${next.title}`}
          isMain
          isTall
          onPress={() => {
            lessonDone(lesson);
            router.setParams({ id: next.id });
          }}
        />
      ) : (
        <>
          <Words color={theme.onBackground}>
            That was the last lesson. From here on, real texts teach you most: open one and tap Translate.
          </Words>
          <Key
            label="Back to all lessons"
            isMain
            isTall
            onPress={() => {
              lessonDone(lesson);
              router.navigate('/course');
            }}
          />
        </>
      )}
    </LessonView>
  );
}
