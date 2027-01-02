/** Everything that is off until someone wants it. */

import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import type { LeaveOut } from '@/domain/page-rules';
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
  open?: {
    label: string;
    to:
      | '/translate'
      | '/words'
      | '/course'
      | '/stories'
      | '/verb'
      | '/say-first'
      | '/recording'
      | '/known'
      | '/sayings';
  }[];
}[] = [
  {
    id: 'french',
    name: 'French',
    says: 'Puts French and English side by side in matching colors, with a dictionary, a list of words to learn, and lessons from the first sound up. Works without internet after one download from Apple. The dictionary is from Wiktionary (CC BY-SA 4.0).',
    open: [
      { label: 'Translate', to: '/translate' },
      { label: 'My words', to: '/words' },
      { label: 'Lessons', to: '/course' },
      { label: 'Stories', to: '/stories' },
      { label: 'Verbs', to: '/verb' },
    ],
  },
  {
    id: 'recordings',
    name: 'Recordings',
    says: 'Real people at full speed: a podcast or anything else that was recorded, beside its text. Each word lights up as it is said, and you can tap, loop, slow down and translate it. Without a text, the iPhone writes down what it hears.',
    open: [{ label: 'Add a recording', to: '/recording' }],
  },
  {
    id: 'myVoice',
    name: 'Record yourself',
    says: 'Adds a Record key under a sentence on Translate, in the view for one sentence. Say it in French, then hear yourself next to the French voice. There is no score. The microphone is only on while you record, and the next recording takes the place of the last.',
  },
  {
    id: 'sayFirst',
    name: 'Say it first',
    says: 'You hear English, get a moment to say it in French, and then hear the answer. It asks your words, a deck or the page that is open, and goes on with the phone locked. No microphone is used.',
    open: [{ label: 'Say it first', to: '/say-first' }],
  },
  {
    id: 'known',
    name: 'New, Learning, Known',
    says: 'Three keys for each French word. You see how much of a page you know, and the words you are learning are asked more often in Say it first.',
    open: [{ label: 'Words on the page', to: '/known' }],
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

const leaves: { id: keyof LeaveOut; label: string; says: string }[] = [
  { id: 'sources', label: 'Sources', says: 'Sources in brackets, as in (Smith, 2020)' },
  { id: 'footnotes', label: 'Footnotes', says: 'Small print at the bottom of pages' },
  { id: 'links', label: 'Links', says: 'Addresses of websites' },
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
              <View style={[styles.keys, styles.wrap]}>
                {open.map(({ label, to }) => (
                  <Key key={to} label={label} onPress={() => router.push(to)} style={styles.link} />
                ))}
              </View>
            )}
          </View>
        </Box>
      ))}
      <Box title="Not read aloud">
        <View style={styles.words}>
          <Words>
            What you pick here is skipped by the voice in every text. It stays on the page. For one sentence,
            hold it and tap Skip.
          </Words>
          <View style={styles.keys}>
            {leaves.map(({ id, label, says }) => (
              <Key
                key={id}
                label={label}
                says={`Skip: ${says}`}
                isOn={extras.leave[id]}
                onPress={() => changeExtras({ leave: { ...extras.leave, [id]: !extras.leave[id] } })}
                style={styles.part}
              />
            ))}
          </View>
        </View>
      </Box>
    </Page>
  );
}

const styles = StyleSheet.create({
  keys: { flexDirection: 'row', gap: gap.sm },
  words: { padding: gap.md, gap: gap.md },
  wrap: { flexWrap: 'wrap' },
  link: { flexGrow: 1 },
  part: { flexGrow: 1, paddingHorizontal: 4 },
});
