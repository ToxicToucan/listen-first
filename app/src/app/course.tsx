/**
 * All lessons of the French course, by level and unit. Any of them can be opened. Only the unit you are in is
 * open at first, or the list would be longer than anyone scrolls.
 */

import { router } from 'expo-router';
import { Fragment, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { allLessons, course, levels } from '@/domain/course';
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
  /** The units that were opened or shut by hand. */
  const [byHand, setByHand] = useState<Record<string, boolean>>({});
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
      <Key label="Stories, from A1 to B2" icon="open" onPress={() => router.push('/stories')} />
      {levels.map(({ name, about: whatFor, units }) => (
        <Fragment key={name}>
          <View style={styles.level}>
            <Words kind="title" accessibilityRole="header">
              {name}
            </Words>
            <Words kind="small" color={theme.onBackgroundMuted}>
              {whatFor}
            </Words>
          </View>
          {units.map(({ title, about, lessons }) => {
            const isOpen = byHand[title] ?? lessons.includes(next);
            return (
              <Box
                key={title}
                title={`${course.findIndex((one) => one.title === title) + 1}. ${title}`}
                isMain={lessons.includes(next)}
                right={
                  <Count
                    done={lessons.filter(({ id }) => progress.done.includes(id)).length}
                    of={lessons.length}
                  />
                }>
                <Row
                  onPress={() => setByHand({ ...byHand, [title]: !isOpen })}
                  says={`${title}. ${about}. ${lessons.length} lessons. ${isOpen ? 'Hide them' : 'Show them'}`}>
                  <View style={styles.grow}>
                    <Words kind="small" color={theme.muted}>
                      {about}
                    </Words>
                  </View>
                  <Words kind="small" color={theme.muted}>
                    {lessons.length}
                  </Words>
                  <Icon name={isOpen ? 'less' : 'more'} color={theme.muted} />
                </Row>
                {isOpen &&
                  lessons.map((lesson) => {
                    const isDone = progress.done.includes(lesson.id);
                    return (
                      <Row
                        key={lesson.id}
                        onPress={() => open(lesson)}
                        isOn={lesson === next}
                        says={`Lesson ${allLessons.indexOf(lesson) + 1}, ${lesson.title}. ${lesson.about}${isDone ? '. Done' : ''}`}>
                        <Words
                          kind="head"
                          color={lesson === next ? theme.accent : theme.muted}
                          style={styles.number}>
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
            );
          })}
        </Fragment>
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
  level: { marginTop: 8, gap: 2 },
  /** Three figures have to fit. */
  number: { width: 32 },
});
