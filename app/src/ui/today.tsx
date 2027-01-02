/** Today's French on Home: the words that are due, the next lesson and a story. No streaks, and nothing is counted. */

import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { allLessons } from '@/domain/course';
import { newIn, storyText } from '@/domain/course/stories';
import { dueNow } from '@/domain/study';
import { minutesOf } from '@/domain/text';
import { goOnWith, readProgress, storyFor } from '@/state/course';
import { readStudy } from '@/state/study';

import type { IconName } from './icons';
import { Box, Icon, Row, Words } from './parts';
import { useTheme } from './theme';
import { useExtras, useProgress, useStudy } from './use-store';

/** Only there while French is on. */
export function Today() {
  const { french } = useExtras();
  return french ? <Rows /> : null;
}

function Rows() {
  const { words } = useStudy();
  const progress = useProgress();
  const [now, setNow] = useState(Date.now);
  useFocusEffect(
    useCallback(() => {
      setNow(Date.now());
      void readStudy();
      void readProgress();
    }, []),
  );
  const due = dueNow(words, now).length;
  const lesson = goOnWith(progress);
  const isOver = progress.done.includes(lesson.id);
  const tale = storyFor(progress, now);
  const count = newIn(tale);
  const isAgain = progress.heard.includes(tale.id);
  return (
    <Box title="Today’s French">
      {due > 0 && (
        <Line
          icon="notes"
          name={due === 1 ? 'One to practice' : `${due} to practice`}
          about="From My words"
          onPress={() => router.navigate('/words')}
        />
      )}
      {!isOver && (
        <Line
          icon="list"
          name={lesson.title}
          about={`${progress.last ? 'Go on with' : 'Start with'} lesson ${allLessons.indexOf(lesson) + 1}`}
          onPress={() => router.push({ pathname: '/lesson', params: { id: lesson.id } })}
        />
      )}
      <Line
        icon="speaker"
        name={tale.title}
        about={`${isAgain ? 'A story to hear again' : 'A story'}, ${minutesOf(storyText(tale).length * 2)} min, ${count} new ${count === 1 ? 'word' : 'words'}`}
        onPress={() => router.push({ pathname: '/story', params: { id: tale.id } })}
      />
    </Box>
  );
}

type LineProps = { icon: IconName; name: string; about: string; onPress: () => void };
function Line({ icon, name, about, onPress }: LineProps) {
  const theme = useTheme();
  return (
    <Row onPress={onPress} says={`${name}. ${about}`}>
      <Icon name={icon} color={theme.muted} />
      <View style={styles.grow}>
        <Words numberOfLines={2}>{name}</Words>
        <Words kind="small" color={theme.muted}>
          {about}
        </Words>
      </View>
      <Icon name="open" color={theme.muted} />
    </Row>
  );
}

const styles = StyleSheet.create({ grow: { flex: 1 } });
