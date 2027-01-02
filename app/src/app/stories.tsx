/** All stories in French by level: those of their own, and those at the end of a lesson. */

import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { allLessons, levels } from '@/domain/course';
import { newIn, stories, type Tale } from '@/domain/course/stories';
import { isReached, readProgress } from '@/state/course';
import { Page } from '@/ui/page';
import { Box, Icon, Row, Words } from '@/ui/parts';
import { useTheme } from '@/ui/theme';
import { useProgress } from '@/ui/use-store';

const open = ({ id }: Tale) => router.push({ pathname: '/story', params: { id } });

export default function Stories() {
  const theme = useTheme();
  const progress = useProgress();
  useEffect(() => void readProgress(), []);
  return (
    <Page title="Stories">
      <Words color={theme.onBackgroundMuted}>
        Short ones, in the words of the lessons before them. The few new words stand on top.
      </Words>
      {levels.map(({ name, units }) => (
        <Box key={name} title={name}>
          {stories
            .filter(({ after }) => units.includes(after))
            .map((tale) => {
              const count = newIn(tale);
              const lessons = isReached(tale, progress)
                ? ''
                : `, after lesson ${allLessons.indexOf(tale.after.lessons.at(-1)!) + 1}`;
              const about = `${count} new ${count === 1 ? 'word' : 'words'}${lessons}`;
              const isHeard = progress.heard.includes(tale.id);
              return (
                <Row
                  key={tale.id}
                  onPress={() => open(tale)}
                  says={`${tale.title}. ${tale.about}. ${about}${isHeard ? '. Heard' : ''}`}>
                  <View style={styles.grow}>
                    <Words>{tale.title}</Words>
                    <Words kind="small" color={theme.muted}>
                      {`${tale.about}. ${about}`}
                    </Words>
                  </View>
                  {isHeard ? (
                    <Icon name="done" color={theme.done} />
                  ) : (
                    <Icon name="open" color={theme.muted} />
                  )}
                </Row>
              );
            })}
          {units
            .flatMap(({ lessons }) => lessons)
            .filter(({ parts }) => parts.some(({ kind }) => kind === 'story'))
            .map(({ id, title }) => (
              <Row
                key={id}
                onPress={() => router.push({ pathname: '/lesson', params: { id } })}
                says={`${title}, a story in a lesson`}>
                <View style={styles.grow}>
                  <Words>{title.replace(/^(?:A whole )?story: /i, '')}</Words>
                  <Words kind="small" color={theme.muted}>
                    {`In lesson ${allLessons.findIndex((one) => one.id === id) + 1}`}
                  </Words>
                </View>
                <Icon
                  name={progress.done.includes(id) ? 'done' : 'open'}
                  color={progress.done.includes(id) ? theme.done : theme.muted}
                />
              </Row>
            ))}
        </Box>
      ))}
    </Page>
  );
}

const styles = StyleSheet.create({ grow: { flex: 1 } });
