/** Everything that is off until someone wants it. */

import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { changeExtras } from '@/state/desk';
import type { ExtraId } from '@/state/extras';
import { Page } from '@/ui/page';
import { Box, Key, Words } from '@/ui/parts';
import { gap, useTheme } from '@/ui/theme';
import { useExtras } from '@/ui/use-store';

const all: {
  id: ExtraId;
  name: string;
  says: string;
  open?: { label: string; to: '/translate' | '/words' | '/sayings' }[];
}[] = [
  {
    id: 'french',
    name: 'French',
    says: 'Shows a sentence in English, with matching colors and word by word. Keeps words to learn, and can repeat each French sentence. Works without internet after one download from Apple.',
    open: [
      { label: 'Translate', to: '/translate' },
      { label: 'My words', to: '/words' },
    ],
  },
  {
    id: 'comics',
    name: 'Comics',
    says: 'Pictures that come together become one comic, read bubble by bubble. With “Adds a section” a pasted picture is its next page.',
  },
  {
    id: 'sayings',
    name: 'Say it like this',
    says: 'For names and words the voice gets wrong. Hold a word, or write it down here.',
    open: [{ label: 'My words to say', to: '/sayings' }],
  },
  {
    id: 'send',
    name: 'Send to other apps',
    says: 'Keys for Google Translate, ChatGPT and the share menu, for a sentence or what you hold. Nothing leaves the iPhone until you tap one.',
  },
];

export default function ExtrasPage() {
  const extras = useExtras();
  const theme = useTheme();
  return (
    <Page title="Extras">
      <Words color={theme.onBackgroundMuted}>What is off stays out of the way.</Words>
      {all.map(({ id, name, says, open }) => (
        <Box
          key={id}
          title={name}
          right={
            <View style={styles.keys}>
              <Key
                label="Off"
                says={`${name} off`}
                isOn={!extras[id]}
                onPress={() => changeExtras({ [id]: false })}
              />
              <Key
                label="On"
                says={`${name} on`}
                isOn={extras[id]}
                onPress={() => changeExtras({ [id]: true })}
              />
            </View>
          }>
          <View style={styles.words}>
            <Words>{says}</Words>
            {extras[id] && open && (
              <View style={styles.keys}>
                {open.map(({ label, to }) => (
                  <Key key={to} label={label} onPress={() => router.push(to)} style={styles.grow} />
                ))}
              </View>
            )}
          </View>
        </Box>
      ))}
    </Page>
  );
}

const styles = StyleSheet.create({
  keys: { flexDirection: 'row', gap: gap.sm },
  words: { padding: gap.md, gap: gap.md },
  grow: { flex: 1 },
});
