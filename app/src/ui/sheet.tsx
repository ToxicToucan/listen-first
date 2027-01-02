/** Something that comes up from the bottom. It goes with a swipe down, a tap beside it, or the key that opened it. */

import { useEffect, useState, type ReactNode } from 'react';
import { Animated, PanResponder, StyleSheet, View } from 'react-native';

import { Listeners } from '@/domain/listeners';
import { buzz, isStill } from '@/state/buzz';

import { gap, useTheme } from './theme';

/** How far down it has to be pulled, or how fast, to go. */
const farEnough = 50;
const fastEnough = 0.5;
/** Farther than any of them is high. */
const outOfSight = 480;

/** Follows a finger that goes down, and calls `onAway` when that was far or fast enough. */
export function useSwipeDown(onAway: () => void, start = 0) {
  const [away] = useState(() => new Listeners());
  useEffect(() => away.add(onAway), [away, onAway]);
  const [y] = useState(() => new Animated.Value(start));
  const [pan] = useState(() => {
    const goBack = () => Animated.spring(y, { toValue: 0, bounciness: 0, useNativeDriver: true }).start();
    return PanResponder.create({
      // Only once it is clear that the finger goes down, so a tap stays with the key under it.
      onMoveShouldSetPanResponderCapture: (_, { dx, dy }) => dy > 8 && dy > Math.abs(dx) * 1.5,
      onPanResponderMove: (_, { dy }) => y.setValue(Math.max(0, dy)),
      onPanResponderRelease: (_, { dy, vy }) => {
        if (dy > farEnough || vy > fastEnough) {
          buzz('tap');
          away.tell();
        } else goBack();
      },
      onPanResponderTerminate: goBack,
    });
  });
  return { y, handlers: pan.panHandlers };
}

/** Stands on top of the bar that plays and lies over the page, so the text under it doesn't move. */
export function Sheet({
  isOpen,
  onClose,
  isAtBottom = false,
  children,
}: {
  isOpen: boolean;
  /** Without a bar under it, it stands on the edge of the screen. */
  isAtBottom?: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const theme = useTheme();
  const { y, handlers } = useSwipeDown(onClose, outOfSight);
  // It stays until it has slid away.
  const [isThere, setThere] = useState(isOpen);
  if (isOpen && !isThere) setThere(true);
  useEffect(() => {
    const move = Animated.timing(y, {
      toValue: isOpen ? 0 : outOfSight,
      duration: isStill() ? 0 : isOpen ? 180 : 160,
      useNativeDriver: true,
    });
    move.start(({ finished }) => finished && !isOpen && setThere(false));
    return () => move.stop();
  }, [isOpen, y]);
  if (!isThere) return null;
  const sheet = (
    <View style={styles.clip} pointerEvents="box-none">
      <Animated.View
        {...handlers}
        onAccessibilityEscape={onClose}
        style={[
          styles.sheet,
          { backgroundColor: theme.bar, borderColor: theme.mainLine, transform: [{ translateY: y }] },
        ]}>
        <View style={styles.top}>
          <View style={[styles.grip, { backgroundColor: theme.onBarMuted }]} />
        </View>
        {children}
      </Animated.View>
    </View>
  );
  return isAtBottom ? (
    sheet
  ) : (
    <View style={styles.onBar} pointerEvents="box-none">
      {sheet}
    </View>
  );
}

/** Everything beside an open sheet. The first touch only closes it, so it never moves the voice by accident. */
export const Beside = ({ onClose }: { onClose: () => void }) => (
  <View
    accessible
    accessibilityRole="button"
    accessibilityLabel="Close"
    onAccessibilityTap={onClose}
    onStartShouldSetResponder={() => true}
    onResponderGrant={onClose}
    style={styles.beside}
  />
);

const styles = StyleSheet.create({
  // It comes out from behind the bar.
  clip: { position: 'absolute', bottom: 0, left: 0, right: 0, overflow: 'hidden' },
  // A line without a height on top of the bar. "100%" leaves out the bar's padding on iOS, so it stood too low.
  onBar: { position: 'absolute', top: 0, left: 0, right: 0, height: 0 },
  sheet: { borderTopWidth: 2, paddingHorizontal: 14, paddingBottom: gap.md },
  top: { height: 24, alignItems: 'center', justifyContent: 'center' },
  grip: { width: 44, height: 4 },
  // On an open iPhone Duo the bar is in the column on the right, and the page is left of it.
  beside: { position: 'absolute', top: 0, bottom: 0, right: 0, left: -3000 },
});
