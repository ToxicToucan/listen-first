/** A sentence in French and English. Words that belong together have one color on both sides. */

import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Piece } from '@/domain/phrases';
import type { Meaning, Translation } from '@/domain/translation';

import { Box, Key, Words } from './parts';
import { gap, useTheme } from './theme';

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
  picked,
  onPick,
  onHear,
}: {
  found: Translation;
  /** The word whose meanings are open. */
  picked: Meaning | null;
  onPick: (word: Meaning) => void;
  onHear: (text: string, isSlow: boolean) => void;
}) {
  const theme = useTheme();
  const { phrases: colors } = theme;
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
          {found.words.map((word) => (
            <Pressable
              key={word.from}
              accessibilityRole="button"
              accessibilityLabel={`${word.word}, ${word.short}`}
              accessibilityHint="Opens its meanings"
              onPress={() => onPick(word)}
              style={[styles.word, { borderColor: word === picked ? theme.mainLine : 'transparent' }]}>
              <Words color={word.phrase >= 0 ? colors[word.phrase % colors.length] : theme.text}>
                {word.word}
              </Words>
              <Words kind="small" color={theme.muted}>
                {word.short}
              </Words>
            </Pressable>
          ))}
        </View>
        <Words kind="small" color={theme.muted} style={styles.hint}>
          Tap a word for all its meanings.
        </Words>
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
  hint: { paddingHorizontal: gap.md, paddingBottom: gap.md },
});
