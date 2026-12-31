/** A short message over the page, with Undo when there is something to take back. */

import { StyleSheet, View } from 'react-native';

import { tell } from '@/state/desk';

import { Key, Words } from './parts';
import { useTheme } from './theme';
import { useDesk } from './use-desk';

export function Note({ bottom }: { bottom: number }) {
  const theme = useTheme();
  const { note, busy } = useDesk();
  const text = busy ?? note?.text;
  if (!text) return null;
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[
        styles.note,
        {
          bottom,
          backgroundColor: theme.selected,
          borderColor: theme.edge,
          boxShadow: `3px 3px 0 ${theme.shadow}`,
        },
      ]}>
      <Words color={theme.onSelected} style={styles.words}>
        {text}
      </Words>
      {!busy && note?.undo && (
        <Key
          label={note.label ?? 'Undo'}
          onPress={() => {
            const { undo } = note;
            tell(null);
            undo?.();
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  note: {
    position: 'absolute',
    left: 14,
    right: 14,
    maxWidth: 480,
    alignSelf: 'center',
    minHeight: 52,
    borderWidth: 2,
    paddingLeft: 14,
    paddingRight: 8,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  words: { flex: 1 },
});
