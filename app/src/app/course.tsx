/** All lessons of the French course, unit by unit. Any of them can be opened. */

import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { allLessons, course } from '@/domain/course';
import type { Lesson } from '@/domain/course/build';
import { goOnWith, readProgress } from '@/state/course';
import { Page } from '@/ui/page';
import { Box, Icon, Key, Row, Words } from '@/ui/parts';
import { useTheme } from '@/ui/theme';
import { useProgress } from '@/ui/use-store';

const open = ({ id }: Lesson) => router.push({ pathname: '/lesson', params: { id } });

export default function Course() {
  const theme = useTheme();
  const progress = useProgress();
  useEffect(() => void readProgress(), []);
  const next = goOnWith(progress);
  return (
    <Page title="Lessons">
      <Words color={theme.onBackgroundMuted}>
        French from the first sound up. Each lesson only uses what came before it.
      </Words>
      <Key
        label={`${progress.last ? 'Go on with' : 'Start with'} lesson ${allLessons.indexOf(next) + 1}`}
        says={`${progress.last ? 'Go on' : 'Start'}: ${next.title}`}
        isMain
        isTall
        onPress={() => open(next)}
      />
      {course.map(({ title, about, lessons }, unit) => (
        <Box
          key={title}
          title={`${unit + 1}. ${title}`}
          isMain={lessons.includes(next)}
          right={
            <Count done={lessons.filter(({ id }) => progress.done.includes(id)).length} of={lessons.length} />
          }>
          <Words kind="small" color={theme.muted} style={styles.about}>
            {about}
          </Words>
          {lessons.map((lesson) => {
            const isDone = progress.done.includes(lesson.id);
            return (
              <Row
                key={lesson.id}
                onPress={() => open(lesson)}
                isOn={lesson === next}
                says={`Lesson ${allLessons.indexOf(lesson) + 1}, ${lesson.title}. ${lesson.about}${isDone ? '. Done' : ''}`}>
                <Words kind="head" color={lesson === next ? theme.accent : theme.muted} style={styles.number}>
                  {allLessons.indexOf(lesson) + 1}
                </Words>
                <View style={styles.grow}>
                  <Words>{lesson.title}</Words>
                  <Words kind="small" color={theme.muted}>
                    {lesson.about}
                  </Words>
                </View>
                {isDone && <Icon name="done" color={theme.done} />}
              </Row>
            );
          })}
        </Box>
      ))}
    </Page>
  );
}

/** Nothing is shown before the first one is done. */
function Count({ done, of }: { done: number; of: number }) {
  const theme = useTheme();
  if (done === 0) return null;
  return (
    <Words kind="small" color={theme.onHeader}>
      {done === of ? 'All done' : `${done} of ${of}`}
    </Words>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  about: { paddingHorizontal: 12, paddingVertical: 9 },
  number: { width: 24 },
});
