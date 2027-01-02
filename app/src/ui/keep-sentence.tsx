/** Keeps a whole sentence in My words. It stands where a French sentence is in view with its English. */

import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import type { Translation } from '@/domain/translation';
import { isSentenceKept, keepSentence } from '@/state/study';

import { Key } from './parts';
import { useStudy } from './use-store';

type KeepSentenceProps = { found: Translation; label?: string; style?: StyleProp<ViewStyle> };

export function KeepSentence({ found, label = 'Keep the sentence', style }: KeepSentenceProps) {
  const { words } = useStudy();
  const isThere = isSentenceKept(words, found.french);
  return (
    <Key
      label={isThere ? 'Sentence kept' : label}
      says={isThere ? 'The sentence is in your words' : 'Keep the whole sentence in your words'}
      isDisabled={isThere}
      isOn={isThere}
      feel="done"
      onPress={() => void keepSentence(found)}
      // It stays as clear as it was, so it is seen at a glance.
      style={[style, isThere && styles.kept]}
    />
  );
}

const styles = StyleSheet.create({ kept: { opacity: 1 } });
