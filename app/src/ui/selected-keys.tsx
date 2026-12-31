/** The keys for what is held. They stand where the others are, and go away with the selection. */

import { setStringAsync } from 'expo-clipboard';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { jumpTo, setNever, tell, translateBegin, unselect } from '@/state/desk';
import { toggleMark } from '@/state/marks';

import { Key, Words } from './parts';
import { SendKeys } from './send-keys';
import { gap, useTheme } from './theme';
import { useDesk } from './use-desk';
import { useExtras } from './use-store';

export function SelectedKeys() {
  const theme = useTheme();
  const { selected, lines } = useDesk();
  const { french, sayings } = useExtras();
  if (!selected) return null;
  const { line, from, text } = selected;
  const word = lines[line]?.words.findLastIndex((one) => one.from <= from) ?? 0;
  const isOneWord = !/\s/.test(text.trim());
  const translate = () => {
    translateBegin();
    // One word is best seen in its sentence.
    router.push({ pathname: '/translate', params: isOneWord ? { line } : { line, text } });
  };
  return (
    <View style={styles.all}>
      <View style={styles.head}>
        <Words kind="small" color={theme.onBackgroundMuted} numberOfLines={1} style={styles.grow}>
          {`“${text}”`}
        </Words>
        <Key icon="close" says="Let go" onPress={() => unselect()} />
      </View>
      <View style={styles.keys}>
        <Key label="Read" says="Read from here" icon="play" onPress={() => jumpTo(line, Math.max(0, word))} />
        {french && <Key label="Translate" onPress={translate} />}
        {sayings && isOneWord && (
          <Key
            label="Say it like"
            says={`Change how ${text} is said`}
            onPress={() => {
              unselect(false);
              router.push({ pathname: '/sayings', params: { word: text } });
            }}
          />
        )}
        <Key
          icon="flag"
          says="Mark this line"
          onPress={() => {
            unselect();
            toggleMark(line);
          }}
        />
        <Key
          label="Skip"
          says="Never read this sentence, wherever it stands in this text"
          icon="mute"
          onPress={() => {
            const sentence = lines[line].text;
            unselect();
            setNever(sentence, true);
            tell('This sentence is never read here.', () => setNever(sentence, false));
          }}
        />
        <Key
          icon="copy"
          says="Copy"
          onPress={() => {
            void setStringAsync(text);
            unselect();
            tell('Copied');
          }}
        />
      </View>
      <SendKeys text={text} language={lines[line]?.language} />
    </View>
  );
}

const styles = StyleSheet.create({
  all: { gap: gap.sm },
  head: { flexDirection: 'row', alignItems: 'center', gap: gap.sm },
  keys: { flexDirection: 'row', gap: gap.sm, flexWrap: 'wrap' },
  grow: { flex: 1 },
});
