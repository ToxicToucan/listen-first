/** A small dictionary that comes up for one word: what it is, all it can mean, and what it means in this sentence. */

import { useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { bareWord, kindOf } from '@/domain/dictionary';
import { meaningsIn, type Meaning, type Translation } from '@/domain/translation';
import { isKept, keepWord } from '@/state/study';

import { Key, Words } from './parts';
import { Beside, Sheet } from './sheet';
import { gap, useTheme } from './theme';
import { useStudy } from './use-store';

type WordSheetProps = {
  found: Translation;
  /** The word that was tapped, or null while it is closed. */
  word: Meaning | null;
  onClose: () => void;
  onHear: (text: string) => void;
};

export function WordSheet({ found, word, onClose, onHear }: WordSheetProps) {
  const insets = useSafeAreaInsets();
  // What it said stays readable while it slides away.
  const [last, setLast] = useState(word);
  if (word && word !== last) setLast(word);
  return (
    <>
      {word && <Beside onClose={onClose} />}
      <Sheet isOpen={!!word} onClose={onClose} isAtBottom>
        <View
          style={{
            paddingLeft: insets.left,
            paddingRight: insets.right,
            paddingBottom: Math.max(gap.md, insets.bottom),
          }}>
          {last && <Entries key={last.from} found={found} word={last} onHear={onHear} />}
        </View>
      </Sheet>
    </>
  );
}

function Entries({
  found,
  word,
  onHear,
}: {
  found: Translation;
  word: Meaning;
  onHear: (text: string) => void;
}) {
  const theme = useTheme();
  const { words: kept } = useStudy();
  const most = useWindowDimensions().height * 0.42;
  const [inside, setInside] = useState(0);
  const isThere = isKept(kept, word.word);
  const { entries, own, here, short } = word;
  // Our own list is only for words that the dictionary doesn't have.
  const alone = own.length > 0 ? own : [short];
  return (
    <View style={styles.all}>
      <View style={styles.head}>
        <Words kind="title" color={theme.onBar} numberOfLines={2} style={styles.grow}>
          {word.word}
        </Words>
        <Key icon="speaker" says={`Hear ${word.word}`} onPress={() => onHear(word.word)} />
        <Key
          label={isThere ? 'Kept' : 'Keep'}
          says={isThere ? 'In your words' : `Keep ${word.word} in your words`}
          isDisabled={isThere}
          isMain
          onPress={() =>
            void keepWord({
              word: word.word,
              meaning: meaningsIn(word) || (here ?? short),
              line: found.french,
              english: found.english,
            })
          }
        />
      </View>
      {here && <Words color={theme.onBar}>{`In this sentence: “${here}”`}</Words>}
      <ScrollView
        style={{ maxHeight: most }}
        contentContainerStyle={styles.entries}
        // Without anything to scroll, a swipe down closes it wherever it starts.
        scrollEnabled={inside > most}
        onContentSizeChange={(_, tall) => setInside(tall)}>
        {entries.map((entry) => (
          <View key={`${entry.base} ${entry.kind} ${entry.meanings[0]}`}>
            <Words kind="small" color={theme.onBarMuted}>
              {[bareWord(word.word) !== entry.base && entry.base, kindOf(entry)].filter(Boolean).join(' · ')}
            </Words>
            {entry.meanings.map((meaning, at) => (
              <Words key={meaning} color={theme.onBar}>
                {entry.meanings.length > 1 ? `${at + 1}. ${meaning}` : meaning}
              </Words>
            ))}
          </View>
        ))}
        {entries.length === 0 && alone[0] !== here && alone[0] !== word.word && (
          <Words color={theme.onBar}>{alone.join(', ')}</Words>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  all: { gap: gap.sm },
  head: { flexDirection: 'row', alignItems: 'center', gap: gap.sm, paddingRight: 3 },
  grow: { flex: 1 },
  entries: { gap: gap.md, paddingBottom: gap.sm },
});
