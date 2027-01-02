/** All words of a deck, to look through. A tap opens the page of a word. */

import { router, useLocalSearchParams } from 'expo-router';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { listed } from '@/domain/browse';
import type { DeckWord } from '@/domain/deck';
import type { Mark } from '@/domain/known';
import { browsing, openBooks } from '@/state/browsing';
import { openDeck } from '@/state/deck';
import { deckMark, readStudy } from '@/state/study';
import { Field } from '@/ui/field';
import { Page } from '@/ui/page';
import { Box, Icon, Key, Row, Words } from '@/ui/parts';
import { gap, useTheme } from '@/ui/theme';
import { markNames } from '@/ui/mark-keys';
import { useBrowsing, useDeck, useExtras, useStudy } from '@/ui/use-store';

const none: DeckWord[] = [];
const open = (shown: DeckWord[], at: number) => {
  browsing.set({ shown });
  router.push({ pathname: '/card', params: { at } });
};

export default function DeckWords() {
  const theme = useTheme();
  const { order, books } = useBrowsing();
  const { known: hasMarks } = useExtras();
  const { words: kept } = useStudy();
  const [mark, setMark] = useState<Mark | null>(null);
  // The same page shows our own common words.
  const { list = '0' } = useLocalSearchParams<{ list?: string }>();
  const isOurs = list === 'common';
  const deck = useDeck().all[Number(list)];
  const words = (isOurs ? books?.basics : deck?.file.words) ?? none;
  const [asked, setAsked] = useState('');
  const wanted = useDeferredValue(asked);
  const found = useMemo(() => listed(words, wanted, order), [words, wanted, order]);
  const marks = useMemo(
    // The marks change with the words that are kept.
    () => new Map(hasMarks && books && kept ? found.map((word) => [word, deckMark(word)]) : []),
    [found, hasMarks, books, kept],
  );
  const shown = useMemo(
    () => (mark && hasMarks ? found.filter((word) => marks.get(word) === mark) : found),
    [found, marks, mark, hasMarks],
  );
  useEffect(() => {
    void openDeck();
    void openBooks();
    void readStudy();
  }, []);
  return (
    <Page title={isOurs ? 'Common words' : (deck?.file.name ?? 'No deck yet')} isFixed>
      <Field
        label="Find in French or English"
        defaultValue=""
        onChangeText={setAsked}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        clearButtonMode="while-editing"
      />
      <View style={styles.keys}>
        <Key
          label={isOurs ? 'In order' : 'Deck order'}
          isOn={order === 'deck'}
          onPress={() => browsing.set({ order: 'deck' })}
          style={styles.key}
        />
        <Key
          label="A to Z"
          isOn={order === 'letters'}
          onPress={() => browsing.set({ order: 'letters' })}
          style={styles.key}
        />
        <Key
          label="Random"
          says="Open a random word"
          isDisabled={shown.length === 0}
          onPress={() => open(shown, Math.floor(Math.random() * shown.length))}
          style={styles.key}
        />
      </View>
      {hasMarks && (
        <View style={styles.keys}>
          {[[null, 'All'] as const, ...markNames].map(([one, name]) => (
            <Key
              key={name}
              label={name}
              isOn={one === mark}
              onPress={() => setMark(one)}
              style={styles.key}
            />
          ))}
        </View>
      )}
      <View style={styles.fill}>
        <Box
          title={
            shown.length === 1
              ? 'One word'
              : shown.length === 0
                ? mark
                  ? 'None of these yet'
                  : 'Not in this list'
                : `${shown.length.toLocaleString('en')} words`
          }
          isMain
          isFull>
          <FlatList
            // Another order or other words start at the top.
            key={`${order} ${wanted} ${mark}`}
            data={shown}
            keyExtractor={(word, at) => `${word.word} ${at}`}
            initialNumToRender={12}
            windowSize={5}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            renderItem={({ item, index }) => (
              <Row onPress={() => open(shown, index)} says={`${item.word}, ${item.meaning}`}>
                <View style={styles.grow}>
                  <Words>{item.word}</Words>
                  <Words kind="small" color={theme.muted} numberOfLines={1}>
                    {item.meaning.replace(/\n/g, ' ')}
                  </Words>
                </View>
                {(marks.get(item) ?? 'new') !== 'new' && (
                  <Words kind="small" color={marks.get(item) === 'known' ? theme.done : theme.heading}>
                    {marks.get(item) === 'known' ? 'Known' : 'Learning'}
                  </Words>
                )}
                <Icon name="open" color={theme.muted} />
              </Row>
            )}
          />
        </Box>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  grow: { flex: 1 },
  keys: { flexDirection: 'row', gap: gap.sm },
  key: { flexGrow: 1, paddingHorizontal: 0 },
});
