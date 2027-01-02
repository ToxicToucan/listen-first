/** The small buzzes in the hand, and whether things may move. A buzz only ever answers a finger, never the voice. */

import {
  ImpactFeedbackStyle,
  impactAsync,
  NotificationFeedbackType,
  notificationAsync,
  selectionAsync,
} from 'expo-haptics';
import { AccessibilityInfo } from 'react-native';

import { getDesk } from './desk';

const kinds = {
  /** One choice took the place of another. The lightest there is. */
  pick: () => selectionAsync(),
  /** A word was tapped, or the voice was started or stopped. */
  tap: () => impactAsync(ImpactFeedbackStyle.Light),
  /** Words are held, or go round and round. */
  hold: () => impactAsync(ImpactFeedbackStyle.Medium),
  /** Something was kept. */
  done: () => notificationAsync(NotificationFeedbackType.Success),
};
export type Buzz = keyof typeof kinds;

/** Nothing waits for it. An iPhone without one, or in Low Power Mode, stays quiet. */
export function buzz(kind: Buzz) {
  if (getDesk().hasBuzz) kinds[kind]().catch(() => undefined);
}

/** Reduce Motion on the iPhone. */
let isReduced = false;
export const isStill = () => isReduced;
/** Once, around every page. */
export function watchMotion(): () => void {
  const set = (is: boolean) => {
    isReduced = is;
  };
  AccessibilityInfo.isReduceMotionEnabled().then(set, () => undefined);
  const listener = AccessibilityInfo.addEventListener('reduceMotionChanged', set);
  return () => listener.remove();
}
