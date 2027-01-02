/** A line to drag through what is read. Nothing moves until the finger lets go, and meanwhile it says where that is. */

import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { buzz } from '@/state/buzz';

import { Words } from './parts';
import { gap, keyLook, useTheme } from './theme';

const thumb = 14;
/** One step for someone who can't drag. */
const step = 0.05;

type TrackProps = {
  /** From 0 to 1. */
  at: number;
  says: string;
  /** What stands at this place. */
  textAt: (share: number) => string;
  onDrop: (share: number) => void;
};

export function Track({ at, says, textAt, onDrop }: TrackProps) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);
  const [held, setHeld] = useState<number | null>(null);
  const from = useRef({ x: 0, page: 0 });
  const room = Math.max(1, width - thumb);
  const limit = (share: number) => Math.min(1, Math.max(0, share));
  const shareAt = (page: number) => limit((from.current.x + page - from.current.page - thumb / 2) / room);
  const shown = held ?? limit(at);
  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={says}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(shown * 100) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={({ nativeEvent }) =>
        onDrop(limit(at + (nativeEvent.actionName === 'increment' ? step : -step)))
      }
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={({ nativeEvent: { locationX, pageX } }) => {
        from.current = { x: locationX, page: pageX };
        setHeld(shareAt(pageX));
        buzz('tap');
      }}
      onResponderMove={({ nativeEvent }) => setHeld(shareAt(nativeEvent.pageX))}
      onResponderTerminate={() => setHeld(null)}
      onResponderRelease={({ nativeEvent }) => {
        setHeld(null);
        buzz('pick');
        onDrop(shareAt(nativeEvent.pageX));
      }}
      style={styles.track}>
      <View pointerEvents="none" style={[styles.line, { backgroundColor: theme.onBarMuted }]} />
      <View
        pointerEvents="none"
        style={[styles.line, { backgroundColor: theme.accent, width: shown * room + thumb / 2 }]}
      />
      <View
        pointerEvents="none"
        style={[styles.thumb, { backgroundColor: theme.accent, left: shown * room }, keyLook(theme, false)]}
      />
      {held !== null && (
        <View
          pointerEvents="none"
          style={[styles.place, { backgroundColor: theme.bar, borderColor: theme.mainLine }]}>
          <Words color={theme.onBar} numberOfLines={1}>
            {textAt(held)}
          </Words>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flex: 1, height: 32, justifyContent: 'center' },
  line: { position: 'absolute', left: 0, right: 0, height: 4 },
  thumb: { position: 'absolute', width: thumb, height: 22 },
  // Over the bar, so the finger doesn't cover it.
  place: {
    position: 'absolute',
    right: 0,
    bottom: 44,
    width: 300,
    borderWidth: 2,
    paddingHorizontal: gap.sm,
    paddingVertical: gap.sm,
  },
});
