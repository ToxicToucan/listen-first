/** A short message over the page, with Undo when there is something to take back. */

import { useEffect } from 'react';
import { Animated, StyleSheet } from 'react-native';

import { isStill } from '@/state/buzz';
import { tell } from '@/state/desk';

import { Key, Words } from './parts';
import { useSwipeDown } from './sheet';
import { useTheme } from './theme';
import { useDesk } from './use-desk';

/** A new one moves up a little, so it is noticed. */
const comesFrom = 24;

export function Note({ bottom }: { bottom: number }) {
  const theme = useTheme();
  const { note, busy } = useDesk();
  const text = busy ?? note?.text;
  // What is still being done stays until it is.
  const { y, handlers } = useSwipeDown(() => !busy && tell(null));
  useEffect(() => {
    if (isStill()) return y.setValue(0);
    y.setValue(comesFrom);
    const move = Animated.spring(y, { toValue: 0, bounciness: 6, useNativeDriver: true });
    move.start();
    return () => move.stop();
  }, [text, y]);
  if (!text) return null;
  return (
    <Animated.View
      {...(!busy && handlers)}
      accessibilityLiveRegion="polite"
      style={[
        styles.note,
        {
          bottom,
          backgroundColor: theme.selected,
          borderColor: theme.edge,
          boxShadow: `3px 3px 0 ${theme.shadow}`,
          transform: [{ translateY: y }],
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
    </Animated.View>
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
