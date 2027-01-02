/** All words of a deck, to look through. A tap opens the page of a word. */

import { router } from 'expo-router';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { listed } from '@/domain/browse';
import type { DeckWord } from '@/domain/deck';
import { browsing, openBooks } from '@/state/browsing';
import { openDeck } from '@/state/deck';
import { Field } from '@/ui/field';
import { Page } from '@/ui/page';
import { Box, Icon, Key, Row, Words } from '@/ui/parts';
import { gap, useTheme } from '@/ui/theme';
import { useBrowsing, useDeck } from '@/ui/use-store';

const none: DeckWord[] = [];
const open = (shown: DeckWord[], at: number) => {
  browsing.set({ shown });
  router.push({ pathname: '/card', params: { at } });
};

export default function DeckWords() {
  const theme = useTheme();
  const { deck } = useDeck();
  const { order } = useBrowsing();
  const words = deck?.file.words ?? none;
  const [asked, setAsked] = useState('');
  const wanted = useDeferredValue(asked);
  const shown = useMemo(() => listed(words, wanted, order), [words, wanted, order]);
  useEffect(() => {
    void openDeck();
    void openBooks();
  }, []);
  return (
    <Page title={deck?.file.name ?? 'No deck yet'} isFixed>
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
          label="Deck order"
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
      <View style={styles.fill}>
        <Box
          title={
            shown.length === 1
              ? 'One word'
              : shown.length === 0
                ? 'Not in this deck'
                : `${shown.length.toLocaleString('en')} words`
          }
          isMain
          isFull>
          <FlatList
            // Another order or other words start at the top.
            key={`${order} ${wanted}`}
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
