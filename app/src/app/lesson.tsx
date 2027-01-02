/** One lesson of the French course. It can be read, tapped word by word, or heard from start to end. */

import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { type ScrollViewInstance, StyleSheet, View } from 'react-native';

import { allLessons, lessonAfter, lessonOf } from '@/domain/course';
import type { Lesson } from '@/domain/course/build';
import { spokenOf } from '@/domain/course/spoken';
import { startsOf } from '@/domain/text';
import { lessonDone, lessonOpened } from '@/state/course';
import { narrator } from '@/state/desk';
import { courseSample, LessonBar, LessonPart } from '@/ui/lesson-parts';
import { Page } from '@/ui/page';
import { Box, Key, Words } from '@/ui/parts';
import { gap, useTheme } from '@/ui/theme';
import { useNarrationPart } from '@/ui/use-desk';

export default function LessonPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const lesson = lessonOf(id);
  if (!lesson) return <Page title="No lesson here">{null}</Page>;
  return <Open key={lesson.id} lesson={lesson} />;
}

function Open({ lesson }: { lesson: Lesson }) {
  const theme = useTheme();
  const page = useRef<ScrollViewInstance>(null);
  const spoken = useMemo(() => spokenOf(lesson), [lesson]);
  const starts = useMemo(() => startsOf(spoken.map(({ line }) => line)), [spoken]);
  const number = allLessons.indexOf(lesson) + 1;
  const next = lessonAfter(lesson);
  /** Where the voice goes on, and if it reads on or says one thing only. */
  const [place, setPlace] = useState(0);
  const [isReading, setReading] = useState(false);
  const at = useNarrationPart(({ sample, sampleLine }) => (sample === courseSample ? sampleLine : -1));
  if (isReading && at >= 0 && at !== place) setPlace(at);

  useEffect(() => {
    lessonOpened(lesson);
    return () => narrator.letGo();
  }, [lesson]);
  const isAtEnd = isReading && at === spoken.length - 1;
  useEffect(() => {
    if (isAtEnd) lessonDone(lesson);
  }, [isAtEnd, lesson]);

  const readFrom = (from: number) => {
    setReading(true);
    setPlace(from);
    narrator.previewFrom(courseSample, from, (line) => spoken[line]?.line ?? null, {
      handsFree: {
        title: lesson.title,
        times: (line) => ({ done: starts[line] ?? 0, all: starts.at(-1)! }),
        // The lock screen asks long after this page was drawn, so the place comes from the voice.
        onCommand: (command) => {
          const last = narrator.now.sampleLine;
          if (command === 'pause') narrator.hush();
          else if (command === 'play') readFrom(last);
          else readFrom(Math.min(spoken.length - 1, Math.max(0, last + (command === 'forward' ? 1 : -1))));
        },
      },
    });
  };
  /** One thing by itself. What was being read stays where it is. */
  const sayOnly = (one: number) => {
    if (one < 0) return;
    setReading(false);
    narrator.previewFrom(courseSample, one, (line) => (line === one ? spoken[one].line : null));
  };
  const isPlaying = isReading && at >= 0;
  const play = () => readFrom(place >= spoken.length - 1 ? 0 : place);
  const goBy = (step: 1 | -1) => {
    const to = Math.min(spoken.length - 1, Math.max(0, place + step));
    if (isPlaying) readFrom(to);
    else {
      setPlace(to);
      sayOnly(to);
    }
  };

  // The page goes along with the voice, part by part.
  const box = useRef(0);
  const tops = useRef<number[]>([]);
  const part = spoken[place]?.part ?? 0;
  useEffect(() => {
    const top = tops.current[part];
    if (isPlaying && top !== undefined)
      page.current?.scrollTo({ y: Math.max(0, box.current + top - 90), animated: true });
  }, [part, isPlaying]);

  return (
    <Page
      title={lesson.title}
      scroller={page}
      bar={
        <LessonBar
          said={`Lesson ${number} of ${allLessons.length}`}
          isPlaying={isPlaying}
          onPlay={play}
          onPause={() => narrator.hush()}
          onBack={place > 0 ? () => goBy(-1) : undefined}
          onForward={place < spoken.length - 1 ? () => goBy(1) : undefined}
        />
      }>
      <View onLayout={({ nativeEvent }) => (box.current = nativeEvent.layout.y)}>
        <Box title={lesson.about} isMain>
          <View style={styles.parts}>
            {lesson.parts.map((one, index) => (
              <View key={index} onLayout={({ nativeEvent }) => (tops.current[index] = nativeEvent.layout.y)}>
                <LessonPart
                  part={one}
                  index={index}
                  spoken={spoken}
                  onSay={sayOnly}
                  onMove={isPlaying ? readFrom : undefined}
                />
              </View>
            ))}
          </View>
        </Box>
      </View>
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
    </Page>
  );
}

const styles = StyleSheet.create({
  parts: { padding: gap.md, gap: gap.lg },
});
