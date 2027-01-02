/** Say it first: English, a moment to say it in French, and then the answer. */

import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Wait, What } from '@/domain/say-first';
import { narrator } from '@/state/desk';
import {
  askedDeck,
  chooseSayFirst,
  filled,
  goBySayFirst,
  isAnswered,
  openSayFirst,
  playSayFirst,
  sayFirstSample,
  type From,
} from '@/state/say-first';
import { LessonBar } from '@/ui/lesson-parts';
import { Choices } from '@/ui/listening';
import { Page } from '@/ui/page';
import { Box, Key, Words } from '@/ui/parts';
import { gap, useTheme } from '@/ui/theme';
import { useDesk, useNarrationPart } from '@/ui/use-desk';
import { useDeck, useSayFirst, useTranslating } from '@/ui/use-store';

const waits: [Wait, string][] = [
  ['short', 'Short'],
  ['usual', 'Usual'],
  ['long', 'Long'],
];
const whats: [What, string][] = [
  ['words', 'Words'],
  ['sentences', 'Sentences'],
];
const empty: Record<From, string> = {
  kept: 'You have no words here yet. Tap a word on Translate and keep it, or pick something else below.',
  deck: 'There is nothing in the deck to ask this way.',
  text: 'There is no sentence on this page that is short enough to keep in mind.',
};

export default function SayFirstPage() {
  const theme = useTheme();
  const { from, deck: picked, what, wait, isTwice, phrases, at } = useSayFirst();
  const { all: decks } = useDeck();
  const deck = askedDeck(picked, decks)?.file.name;
  const { doc } = useDesk();
  const known = useTranslating();
  const { state } = known;
  useEffect(() => {
    void openSayFirst();
    return () => narrator.letGo();
  }, []);

  const isPlaying = useNarrationPart(({ sample }) => sample === sayFirstSample);
  const isQuiet = useNarrationPart(({ isSampleQuiet }) => isSampleQuiet);
  const isHeard = useNarrationPart(isAnswered);
  const phrase = filled(phrases?.[at], known);
  // A look at the answer is only for the phrase it was asked for.
  const [shown, setShown] = useState(-1);
  const isShown = isHeard || shown === at;
  const isTurn = isPlaying && isQuiet && !isHeard;

  const froms: { from: From; name: string; deck?: string }[] = [
    { from: 'kept', name: 'My words' },
    ...decks.map(({ file: { name } }) => ({ from: 'deck' as const, name, deck: name })),
    ...(doc ? [{ from: 'text' as const, name: 'This page' }] : []),
  ];
  const cantTranslate = from === 'text' && state !== 'ready' && state !== 'unknown';
  return (
    <Page
      title="Say it first"
      bar={
        <LessonBar
          said={
            phrases?.length
              ? `${(at + 1).toLocaleString('en')} of ${phrases.length.toLocaleString('en')}`
              : ''
          }
          says="Ask me"
          isPlaying={isPlaying}
          onPlay={playSayFirst}
          onPause={() => narrator.hush()}
          onBack={at > 0 ? () => goBySayFirst(-1) : undefined}
          onForward={phrases && at < phrases.length - 1 ? () => goBySayFirst(1) : undefined}
        />
      }>
      <Words color={theme.onBackgroundMuted}>
        Hear the English, say it in French, then hear the answer. It goes on with the phone locked.
      </Words>
      <Box title={isTurn ? 'Your turn' : isHeard ? 'The answer' : 'In French?'} isMain>
        {phrases?.length === 0 ? (
          <Words style={styles.words}>{empty[from]}</Words>
        ) : cantTranslate ? (
          <Words style={styles.words}>Open Translate once first, to get Apple’s French.</Words>
        ) : (
          <View style={styles.words}>
            <Words style={styles.large}>
              {phrase ? phrase.english : phrase === undefined && phrases ? 'Translating…' : ' '}
            </Words>
            <View style={[styles.answer, { borderColor: isTurn ? theme.accent : theme.line }]}>
              {isShown && phrase ? (
                <Words style={[styles.large, { color: theme.done }]}>{phrase.french}</Words>
              ) : (
                <Key label="Show the French" isDisabled={!phrase} onPress={() => setShown(at)} />
              )}
            </View>
          </View>
        )}
      </Box>
      <Box title="What it asks">
        <View style={styles.words}>
          <Choices name="From" color={theme.muted}>
            {froms.map((one) => (
              <Key
                key={one.name}
                label={one.name}
                isOn={one.from === from && (from !== 'deck' || one.deck === deck)}
                onPress={() =>
                  chooseSayFirst(one.deck ? { from: one.from, deck: one.deck } : { from: one.from })
                }
                style={styles.key}
              />
            ))}
          </Choices>
          {from !== 'text' && (
            <Choices name="One by one, or in use" color={theme.muted}>
              {whats.map(([one, name]) => (
                <Key
                  key={one}
                  label={name}
                  isOn={one === what}
                  onPress={() => chooseSayFirst({ what: one })}
                  style={styles.key}
                />
              ))}
            </Choices>
          )}
          <Choices name="Time to say it" color={theme.muted}>
            {waits.map(([one, name]) => (
              <Key
                key={one}
                label={name}
                isOn={one === wait}
                onPress={() => chooseSayFirst({ wait: one })}
                style={styles.key}
              />
            ))}
          </Choices>
          <Choices name="The answer is said" color={theme.muted}>
            <Key
              label="Once"
              isOn={!isTwice}
              onPress={() => chooseSayFirst({ isTwice: false })}
              style={styles.key}
            />
            <Key
              label="Twice"
              isOn={isTwice}
              onPress={() => chooseSayFirst({ isTwice: true })}
              style={styles.key}
            />
          </Choices>
        </View>
      </Box>
    </Page>
  );
}

const styles = StyleSheet.create({
  words: { padding: gap.md, gap: gap.md },
  large: { fontSize: 20, lineHeight: 30 },
  answer: { borderWidth: 2, borderStyle: 'dashed', padding: gap.md, minHeight: 72, justifyContent: 'center' },
  key: { flexGrow: 1 },
});
