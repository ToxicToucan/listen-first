/** A lesson or a story as a page: read, tapped word by word, or heard from start to end, with the page going along. */

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { type ScrollViewInstance, StyleSheet, View } from 'react-native';

import type { Lesson } from '@/domain/course/build';
import { spokenOf } from '@/domain/course/spoken';
import { startsOf } from '@/domain/text';
import { narrator } from '@/state/desk';

import { courseSample, LessonBar, LessonPart } from './lesson-parts';
import { Page } from './page';
import { Box } from './parts';
import { gap } from './theme';
import { useNarrationPart } from './use-desk';

type LessonViewProps = {
  lesson: Lesson;
  /** Above the keys of the bar, such as "Lesson 3 of 193". */
  said: string;
  /** What Play does. */
  says?: string;
  /** Once it was heard to its last line. */
  onHeard: () => void;
  /** What comes under it. */
  children: ReactNode;
};

/** Give it the ID of the lesson as its key, so another one starts at its top. */
export function LessonView({ lesson, said, says, onHeard, children }: LessonViewProps) {
  const page = useRef<ScrollViewInstance>(null);
  const spoken = useMemo(() => spokenOf(lesson), [lesson]);
  const starts = useMemo(() => startsOf(spoken.map(({ line }) => line)), [spoken]);
  /** Where the voice goes on, and if it reads on or says one thing only. */
  const [place, setPlace] = useState(0);
  const [isReading, setReading] = useState(false);
  const at = useNarrationPart(({ sample, sampleLine }) => (sample === courseSample ? sampleLine : -1));
  if (isReading && at >= 0 && at !== place) setPlace(at);

  useEffect(() => () => narrator.letGo(), []);
  const isAtEnd = isReading && at === spoken.length - 1;
  useEffect(() => {
    if (isAtEnd) onHeard();
    // What it does then may be new each time, and that is no reason to do it again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAtEnd]);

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
          said={said}
          says={says}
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
      {children}
    </Page>
  );
}

const styles = StyleSheet.create({
  parts: { padding: gap.md, gap: gap.lg },
});
