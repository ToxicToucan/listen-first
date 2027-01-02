/** One word of a deck: its card, a small lesson, and all that the dictionary knows. A swipe goes to the next. */

import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, type ScrollViewInstance, StyleSheet, View } from 'react-native';

import type { Lesson } from '@/domain/lessons';
import { linesIn } from '@/domain/text';
import { wordAlone, type Translation } from '@/domain/translation';
import { Listeners } from '@/domain/listeners';
import { lessonFor, openBooks } from '@/state/browsing';
import { narrator } from '@/state/desk';
import { readStudy } from '@/state/study';
import { Page } from '@/ui/page';
import { Box, Key, Words } from '@/ui/parts';
import { gap, useTheme } from '@/ui/theme';
import { useBrowsing } from '@/ui/use-store';
import { hasMore, WordCard } from '@/ui/word-sheet';

const hear = (text: string) => narrator.preview(linesIn(text, 'fr', 'word'));
/** So far to the side a finger has to go. */
const farEnough = 50;
/** A verb can have forty forms. */
const fewForms = 12;

export default function CardPage() {
  const theme = useTheme();
  const page = useRef<ScrollViewInstance>(null);
  const { shown, books } = useBrowsing();
  const at = Number(useLocalSearchParams<{ at: string }>().at ?? 0);
  const card = shown[at];
  useEffect(() => {
    void openBooks();
    void readStudy();
    return () => narrator.hush();
  }, []);
  const go = (to: number) => {
    if (!shown[to] || to === at) return;
    narrator.hush();
    router.setParams({ at: String(to) });
    page.current?.scrollTo({ y: 0, animated: false });
  };
  const handlers = useSwipeAside((step) => go(at + step));

  const word = useMemo(() => card && books && wordAlone(card, books.dictionary), [card, books]);
  const forms = useMemo(
    () => (word && books ? books.dictionary.formsOf(word.entries[0]?.base ?? word.word) : []),
    [word, books],
  );
  if (!card) return <Page title="No word here">{null}</Page>;
  const lesson = lessonFor(word?.word ?? '');
  // What is kept has the example of the card with it.
  const found: Translation = {
    french: card.line || card.word,
    english: card.english,
    frenchPieces: [],
    englishPieces: [],
    words: [],
  };
  return (
    <Page
      title=""
      scroller={page}
      right={
        <>
          <Key icon="rewind" says="The word before" isDisabled={at === 0} onPress={() => go(at - 1)} />
          <Key
            icon="skip"
            says="The next word"
            isDisabled={at >= shown.length - 1}
            onPress={() => go(at + 1)}
          />
          <Key
            label="Random"
            says="Open a random word"
            isDisabled={shown.length < 2}
            onPress={() => go(Math.floor(Math.random() * shown.length))}
          />
        </>
      }>
      <View {...handlers} style={styles.all}>
        <Words kind="small" color={theme.onBackgroundMuted} style={styles.place}>
          {`Word ${(at + 1).toLocaleString('en')} of ${shown.length.toLocaleString('en')}`}
        </Words>
        {/* The same card as on Translate, so it has the same colors. */}
        {word && (
          <View style={[styles.card, { backgroundColor: theme.bar, borderColor: theme.mainLine }]}>
            <WordCard key={at} found={found} word={word} onHear={hear} part="card" />
          </View>
        )}
        {lesson && <LessonBox lesson={lesson} />}
        {word && hasMore(word) && (
          <View style={[styles.card, { backgroundColor: theme.bar, borderColor: theme.line }]}>
            <Words kind="head" color={theme.onBar}>
              More meanings
            </Words>
            <WordCard key={at} found={found} word={word} onHear={hear} part="dictionary" />
          </View>
        )}
        {forms.length > 0 && <Forms key={at} forms={forms} />}
      </View>
    </Page>
  );
}

function LessonBox({ lesson: { use, watch, memory, says } }: { lesson: Lesson }) {
  const theme = useTheme();
  return (
    <Box title="Lesson" isMain>
      <View style={styles.lesson}>
        <Words>{use}</Words>
        {says.map(({ french, literal, english }) => (
          <View key={french} style={styles.say}>
            <View style={styles.grow}>
              <Words color={theme.heading}>{french}</Words>
              {literal !== english && (
                <Words kind="small" color={theme.muted}>
                  {literal}
                </Words>
              )}
              <Words>{english}</Words>
            </View>
            <Key icon="speaker" says={`Hear ${french}`} onPress={() => hear(french)} />
          </View>
        ))}
        {watch !== '' && <Aside name="Watch out" text={watch} />}
        {memory !== '' && <Aside name="To remember it" text={memory} />}
      </View>
    </Box>
  );
}

/** Set apart by a line, so it is found at a glance. */
function Aside({ name, text }: { name: string; text: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.aside, { borderColor: theme.accent }]}>
      <Words kind="small" color={theme.muted}>
        {name}
      </Words>
      <Words>{text}</Words>
    </View>
  );
}

function Forms({ forms }: { forms: string[] }) {
  const theme = useTheme();
  const [isAll, setAll] = useState(false);
  return (
    <Box
      title={forms.length === 1 ? 'One other form' : `${forms.length} other forms`}
      right={
        forms.length > fewForms && (
          <Key label={isAll ? 'Fewer' : 'All'} says="Show all forms" onPress={() => setAll(!isAll)} />
        )
      }>
      <Words color={theme.text} style={styles.lesson}>
        {(isAll ? forms : forms.slice(0, fewForms)).join(', ')}
        {!isAll && forms.length > fewForms && ' …'}
      </Words>
    </Box>
  );
}

/** Calls back with 1 for a swipe to the left, which brings the next one, and with -1 for one to the right. */
function useSwipeAside(onSwipe: (step: 1 | -1) => void) {
  const [next] = useState(() => new Listeners());
  const [before] = useState(() => new Listeners());
  useEffect(() => next.add(() => onSwipe(1)), [next, onSwipe]);
  useEffect(() => before.add(() => onSwipe(-1)), [before, onSwipe]);
  const [pan] = useState(() =>
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, { dx, dy }) =>
        Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 2,
      onPanResponderRelease: (_, { dx }) => {
        if (Math.abs(dx) > farEnough) (dx < 0 ? next : before).tell();
      },
    }),
  );
  return pan.panHandlers;
}

const styles = StyleSheet.create({
  all: { gap: gap.lg },
  grow: { flex: 1 },
  place: { marginVertical: -gap.sm },
  card: { borderWidth: 2, padding: gap.md, gap: gap.sm },
  lesson: { padding: gap.md, gap: gap.md },
  aside: { borderLeftWidth: 4, paddingLeft: gap.md },
  say: { flexDirection: 'row', alignItems: 'center', gap: gap.sm },
});
