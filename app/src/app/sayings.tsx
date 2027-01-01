/** Words that the voice should say another way than they are written. */

import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { keyOf } from '@/domain/sayings';
import { linesOf } from '@/domain/text';
import { changeExtras, narrator, tell } from '@/state/desk';
import { Field } from '@/ui/field';
import { Page } from '@/ui/page';
import { Box, Key, Row, Words } from '@/ui/parts';
import { gap, useTheme } from '@/ui/theme';
import { useExtras } from '@/ui/use-store';

const hear = (text: string) => {
  const [line] = linesOf([{ text, isHead: false }], 'heard');
  if (line) narrator.preview(line);
};

export default function Sayings() {
  const theme = useTheme();
  const { says } = useExtras();
  const { word: held = '' } = useLocalSearchParams<{ word?: string }>();
  const [word, setWord] = useState(held);
  const [say, setSay] = useState(() => says.find((one) => keyOf(one.word) === keyOf(held))?.say ?? '');
  const without = (one: string) => says.filter((other) => keyOf(other.word) !== keyOf(one));
  const isOneWord = keyOf(word) !== '' && !/\s/.test(word.trim());
  const save = () => {
    changeExtras({ says: [{ word: word.trim(), say: say.trim() }, ...without(word)] });
    setWord('');
    setSay('');
  };
  return (
    <Page title="Say it like this">
      <Box title="A word the voice gets wrong" isMain>
        <View style={styles.form}>
          <Field label="As it is written" value={word} onChangeText={setWord} autoCorrect={false} />
          <Field
            label="How it sounds, like shi-vawn"
            value={say}
            onChangeText={setSay}
            autoCorrect={false}
            autoCapitalize="none"
          />
          {word.trim() !== '' && !isOneWord && (
            <Words kind="small" color={theme.danger}>
              One word at a time.
            </Words>
          )}
          <View style={styles.keys}>
            <Key
              label="Now"
              icon="speaker"
              says="Hear it as it is said now"
              isDisabled={!word.trim()}
              onPress={() => hear(word)}
            />
            <Key
              label="Yours"
              icon="speaker"
              says="Hear it your way"
              isDisabled={!say.trim()}
              onPress={() => hear(say)}
            />
            <Key
              label="Save"
              isMain
              isDisabled={!isOneWord || !say.trim()}
              onPress={save}
              style={styles.grow}
            />
          </View>
        </View>
      </Box>
      {says.length > 0 && (
        <Box title="Said your way">
          {says.map((one) => (
            <Row
              key={one.word}
              onPress={() => {
                setWord(one.word);
                setSay(one.say);
              }}
              says={`Change ${one.word}, said ${one.say}`}
              side={
                <View style={styles.side}>
                  <Key
                    icon="bin"
                    says={`Delete ${one.word}`}
                    onPress={() => {
                      changeExtras({ says: without(one.word) });
                      tell(`${one.word} is said as before`, () => changeExtras({ says }));
                    }}
                  />
                </View>
              }>
              <View style={styles.grow}>
                <Words>{one.word}</Words>
                <Words kind="small" color={theme.muted}>
                  {one.say}
                </Words>
              </View>
            </Row>
          ))}
        </Box>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  form: { padding: gap.md, gap: gap.md },
  keys: { flexDirection: 'row', gap: gap.sm },
  grow: { flex: 1 },
  side: { paddingRight: gap.md },
});
