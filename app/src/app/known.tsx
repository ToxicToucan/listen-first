/** The words of the text that is open: how many of them are known, and each of them to mark. */

import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { shareKnown, wordsOn, type Mark, type PageWord } from '@/domain/known';
import { linesIn, partOf } from '@/domain/text';
import { narrator } from '@/state/desk';
import { markWord } from '@/state/study';
import { markNames } from '@/ui/mark-keys';
import { Page } from '@/ui/page';
import { Box, Key, Row, Words } from '@/ui/parts';
import { gap, useTheme } from '@/ui/theme';
import { usePageWords } from '@/ui/page-words';
import { useDesk } from '@/ui/use-desk';

/** So many new words are enough at once. */
const some = 5;
const hear = (text: string) => narrator.preview(linesIn(text, 'fr', 'word'));

export default function KnownPage() {
  const theme = useTheme();
  const { doc, lines } = useDesk();
  const hasPages = new Set(lines.map(partOf)).size > 1;
  const [isPage, setPage] = useState(false);
  const { french, found, dictionary } = usePageWords(!isPage);
  const where = hasPages && isPage ? 'page' : 'text';
  const [shown, setShown] = useState<Mark>('new');
  useEffect(() => () => narrator.hush(), []);
  const list = found?.words.filter(({ mark }) => mark === shown) ?? [];
  const countOf = (mark: Mark) => found?.words.filter((one) => one.mark === mark).length ?? 0;
  const markIt = ({ base, meaning }: PageWord, mark: Mark) => {
    // The sentence it stands in goes along, for My words.
    const line = french.find(({ text }) =>
      wordsOn([text], dictionary!, new Map()).words.some((one) => one.base === base),
    );
    void markWord({ word: base, base, meaning, line: line?.text ?? '', english: '' }, mark);
  };
  if (!doc || (found && found.all === 0)) {
    return (
      <Page title="Words on the page">
        <Words color={theme.onBackground}>
          Open a French text first. Its words are here then, with the most used on top.
        </Words>
      </Page>
    );
  }
  return (
    <Page title="Words on the page" isFixed>
      {found && (
        <View style={styles.share}>
          <Words color={theme.onBackground}>{`You know ${shareKnown(found)}% of this ${where}.`}</Words>
          <View style={[styles.bar, { borderColor: theme.onBackground }]}>
            <View style={{ flex: found.known, backgroundColor: theme.done }} />
            <View style={{ flex: found.learning, backgroundColor: theme.accent }} />
            <View style={{ flex: found.all - found.known - found.learning }} />
          </View>
        </View>
      )}
      {hasPages && (
        <View style={styles.keys}>
          <Key label="Whole text" isOn={!isPage} onPress={() => setPage(false)} style={styles.key} />
          <Key label="This page" isOn={isPage} onPress={() => setPage(true)} style={styles.key} />
        </View>
      )}
      <View style={styles.keys}>
        {markNames.map(([mark, name]) => (
          <Key
            key={mark}
            label={`${name} ${countOf(mark)}`}
            isOn={mark === shown}
            onPress={() => setShown(mark)}
            style={styles.key}
          />
        ))}
      </View>
      <View style={styles.fill}>
        <Box
          title={titles[shown]}
          isMain
          isFull
          right={
            shown === 'new' &&
            list.length > some && (
              <Key
                label={`Learn ${some}`}
                says={`Learn the first ${some} of these`}
                feel="done"
                onPress={() => list.slice(0, some).forEach((word) => markIt(word, 'learning'))}
              />
            )
          }>
          <FlatList
            key={shown}
            data={list}
            keyExtractor={({ base }) => base}
            initialNumToRender={12}
            windowSize={5}
            ListEmptyComponent={<Words style={styles.none}>{found ? `None in this ${where}.` : '…'}</Words>}
            renderItem={({ item }) => (
              <Row
                onPress={() => hear(item.base)}
                says={`Hear ${item.base}, ${item.meaning}`}
                side={
                  <View style={styles.side}>
                    {markNames
                      .filter(([mark]) => mark !== shown)
                      .map(([mark, name]) => (
                        <Key
                          key={mark}
                          label={name}
                          says={`${item.base} is ${name.toLowerCase()}`}
                          onPress={() => markIt(item, mark)}
                        />
                      ))}
                  </View>
                }>
                <View style={styles.fill}>
                  <Words>{item.base}</Words>
                  <Words kind="small" color={theme.muted} numberOfLines={2}>
                    {item.meaning}
                  </Words>
                </View>
              </Row>
            )}
          />
        </Box>
      </View>
    </Page>
  );
}
const titles: Record<Mark, string> = {
  new: 'New, the most useful first',
  learning: 'You are learning these',
  known: 'You know these',
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
  share: { gap: gap.sm },
  bar: { flexDirection: 'row', height: 14, borderWidth: 2 },
  keys: { flexDirection: 'row', gap: gap.sm },
  key: { flexGrow: 1, paddingHorizontal: 0 },
  side: { flexDirection: 'row', gap: gap.sm, paddingRight: gap.sm },
  none: { padding: gap.md },
});
