/** A sentence in French and English. Words that belong together have one color on both sides. */

import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Piece } from '@/domain/phrases';
import type { Translation } from '@/domain/translation';
import { isKept, keepWord } from '@/state/study';

import { Box, Key, Words } from './parts';
import { gap, useTheme } from './theme';
import { useStudy } from './use-store';

export function Colored({
  text,
  pieces,
  colors,
  color,
  size,
  rowHeight = 1.5,
}: {
  text: string;
  pieces: Piece[];
  colors: string[];
  color: string;
  size: number;
  rowHeight?: number;
}) {
  const parts: { text: string; phrase: number }[] = [];
  let end = 0;
  for (const { from, to, phrase } of pieces) {
    parts.push({ text: text.slice(end, from), phrase: -1 }, { text: text.slice(from, to), phrase });
    end = to;
  }
  parts.push({ text: text.slice(end), phrase: -1 });
  return (
    <Words selectable color={color} style={{ fontSize: size, lineHeight: Math.round(size * rowHeight) }}>
      {parts.map(({ text: part, phrase }, at) => (
        <Text key={at} style={phrase >= 0 && { color: colors[phrase % colors.length] }}>
          {part}
        </Text>
      ))}
    </Words>
  );
}

export function TranslationView({
  found,
  onHear,
}: {
  found: Translation;
  onHear: (text: string, isSlow: boolean) => void;
}) {
  const theme = useTheme();
  const { words: kept } = useStudy();
  const [picked, setPicked] = useState(-1);
  const word = found.words[picked];
  const { phrases: colors } = theme;
  // Where the word stands in the sentence says more than what it means by itself.
  const inside = word && found.englishPieces.find(({ phrase }) => phrase === word.phrase);
  const here = inside && found.english.slice(inside.from, inside.to);
  const isThere = !!word && isKept(kept, word.word);
  return (
    <>
      <Box
        title="French"
        isMain
        right={
          <View style={styles.keys}>
            <Key label="Slower" says="Hear it slower" onPress={() => onHear(found.french, true)} />
            <Key icon="speaker" says="Hear it" onPress={() => onHear(found.french, false)} />
          </View>
        }>
        <View style={styles.words}>
          <Colored
            text={found.french}
            pieces={found.frenchPieces}
            colors={colors}
            color={theme.text}
            size={21}
          />
        </View>
      </Box>
      <Box title="English">
        <View style={styles.words}>
          <Colored
            text={found.english}
            pieces={found.englishPieces}
            colors={colors}
            color={theme.text}
            size={19}
          />
        </View>
      </Box>
      <Box title="Word by word">
        <View style={styles.row}>
          {found.words.map(({ word: french, meanings, phrase, from }, at) => (
            <Pressable
              key={from}
              accessibilityRole="button"
              accessibilityLabel={`${french}, ${meanings.join(', ')}`}
              accessibilityState={{ selected: at === picked }}
              onPress={() => setPicked(at === picked ? -1 : at)}
              style={[styles.word, { borderColor: at === picked ? theme.mainLine : 'transparent' }]}>
              <Words color={phrase >= 0 ? colors[phrase % colors.length] : theme.text}>{french}</Words>
              <Words kind="small" color={theme.muted}>
                {meanings[0]}
              </Words>
            </Pressable>
          ))}
        </View>
        {word ? (
          <View style={[styles.picked, { borderColor: theme.line }]}>
            <View style={styles.grow}>
              <Words>{word.meanings.join(', ')}</Words>
              {here && here.toLowerCase() !== word.meanings[0] && (
                <Words kind="small" color={theme.muted}>{`Here: “${here}”`}</Words>
              )}
            </View>
            <Key icon="speaker" says={`Hear ${word.word}`} onPress={() => onHear(word.word, false)} />
            <Key
              label={isThere ? 'Kept' : 'Keep'}
              says={isThere ? 'In your words' : `Keep ${word.word} in your words`}
              isDisabled={isThere}
              isMain
              onPress={() =>
                void keepWord({
                  word: word.word,
                  meaning: word.meanings.join(', '),
                  line: found.french,
                  english: found.english,
                })
              }
            />
          </View>
        ) : (
          <Words kind="small" color={theme.muted} style={styles.hint}>
            Tap a word for its other meanings, or to keep it.
          </Words>
        )}
      </Box>
    </>
  );
}

const styles = StyleSheet.create({
  keys: { flexDirection: 'row', gap: gap.sm },
  words: { padding: gap.md },
  row: { flexDirection: 'row', flexWrap: 'wrap', padding: gap.sm, gap: 2 },
  word: {
    minHeight: 48,
    minWidth: 40,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    borderWidth: 2,
  },
  picked: { flexDirection: 'row', alignItems: 'center', gap: gap.sm, padding: gap.md, borderTopWidth: 1 },
  grow: { flex: 1 },
  hint: { paddingHorizontal: gap.md, paddingBottom: gap.md },
});
