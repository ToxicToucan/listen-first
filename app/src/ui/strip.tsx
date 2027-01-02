/**
 * On iPhone Duo the clock sits in a strip at the side. Back and the pages used most are under it, in the same
 * place on every page.
 */

import { requireNativeView, requireOptionalNativeModule } from 'expo';
import { router, usePathname } from 'expo-router';
import { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
  type NativeSyntheticEvent,
  type ViewProps,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { translateAgain } from '@/state/desk';

import { goBack, useStrip } from './back';
import type { IconName } from './icons';
import { Icon, Words } from './parts';
import { gap, useTheme } from './theme';
import { useExtras } from './use-store';

type ClockProps = ViewProps & { onChange: (event: NativeSyntheticEvent<{ end: number }>) => void };
/** From modules/clock-strip. A live activity of another app, such as a timer, pushes the clock further down. */
const Clock = requireOptionalNativeModule('ClockStrip') ? requireNativeView<ClockProps>('ClockStrip') : null;
/** What the clock, signal and battery take until iOS says. */
const usualClock = 176;
/** The bar that plays, without the room under it. */
const barHeight = 110;
/** How high a tab is. */
const [least, most] = [40, 52];

type Tab = { name: string; icon: IconName; isHere?: boolean; isOff?: boolean; open: () => void };

/** All that was opened from it is closed, so Back doesn't go through it again. */
const goHome = () => (router.canDismiss() ? router.dismissAll() : router.replace('/'));

/** Opens the text that is read, or the one that was translated last, at its place. */
export async function openTranslate(isReading = false) {
  const line = await translateAgain(isReading);
  router.navigate({ pathname: '/translate', params: line < 0 ? {} : { line } });
}

export function StripTabs() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const side = useStrip();
  const { french } = useExtras();
  const page = usePathname();
  const { height } = useWindowDimensions();
  const [clock, setClock] = useState(usualClock);
  if (!side) return null;
  const isHome = page === '/';
  const tabs: Tab[] = [
    { name: 'Back', icon: 'back', isOff: isHome, open: goBack },
    { name: 'Home', icon: 'home', isHere: isHome, open: goHome },
    ...(french
      ? ([
          {
            name: 'Translate',
            icon: 'turn',
            isHere: page === '/translate',
            open: () => void openTranslate(page === '/read'),
          },
          {
            name: 'My words',
            icon: 'notes',
            isHere: page === '/words',
            open: () => router.navigate('/words'),
          },
          {
            name: 'Lessons',
            icon: 'list',
            isHere: page === '/course',
            open: () => router.navigate('/course'),
          },
        ] satisfies Tab[])
      : []),
  ];
  // The bar that plays runs under the strip, and a timer of another app pushes the clock down.
  const room = height - clock - gap.sm - barHeight - insets.bottom;
  const tall = Math.max(least, Math.min(most, room / tabs.length - gap.sm));
  return (
    <>
      {Clock && (
        <Clock
          pointerEvents="none"
          style={StyleSheet.absoluteFill}
          onChange={({ nativeEvent: { end } }) => setClock(Math.ceil(end))}
        />
      )}
      <View
        accessibilityRole="tablist"
        style={[styles.tabs, { top: clock + gap.sm, [side]: 0, width: insets[side] }]}>
        {tabs.map(({ name, icon, isHere, isOff, open }) => {
          const color = isHere ? theme.onAccent : theme.onKey;
          return (
            <Pressable
              key={name}
              accessibilityRole={name === 'Back' ? 'button' : 'tab'}
              accessibilityLabel={name}
              accessibilityState={{ selected: isHere, disabled: isOff }}
              disabled={isOff}
              onPress={() => !isHere && open()}
              style={({ pressed }) => [
                styles.tab,
                {
                  height: tall,
                  backgroundColor: isHere ? theme.accent : pressed ? theme.header : theme.key,
                  borderColor: isHere ? theme.accent : theme.line,
                },
                isOff && styles.off,
              ]}>
              <Icon name={icon} color={color} />
              {/* The strip has no room for larger letters. */}
              <Words
                kind="title"
                color={color}
                numberOfLines={1}
                maxFontSizeMultiplier={1}
                style={styles.name}>
                {name}
              </Words>
            </Pressable>
          );
        })}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  tabs: { position: 'absolute', paddingHorizontal: 6, gap: gap.sm },
  off: { opacity: 0.45 },
  tab: { alignItems: 'center', justifyContent: 'center', gap: 3, borderWidth: 2 },
  name: { fontSize: 11, lineHeight: 13 },
});
