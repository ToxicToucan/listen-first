/** New, Learning and Known, for one word. Learning puts it in My words. */

import { StyleSheet, View } from 'react-native';

import type { Mark } from '@/domain/known';
import { marksNow, markWord } from '@/state/study';

import { Key } from './parts';
import { gap } from './theme';
import { useMarkOf } from './use-store';

export const markNames: [Mark, string][] = [
  ['new', 'New'],
  ['learning', 'Learning'],
  ['known', 'Known'],
];

export function MarkKeys({ word }: { word: Parameters<typeof markWord>[0] }) {
  const mark = useMarkOf(word.base);
  return (
    <View style={styles.keys}>
      {markNames.map(([one, name]) => (
        <Key
          key={one}
          label={name}
          says={`${word.word} is ${name.toLowerCase()}`}
          isOn={one === mark}
          onPress={() => one !== (marksNow().get(word.base) ?? 'new') && void markWord(word, one)}
          style={styles.key}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  keys: { flexDirection: 'row', gap: gap.sm, paddingRight: 3 },
  key: { flexGrow: 1, flexBasis: 0, paddingHorizontal: 0 },
});
