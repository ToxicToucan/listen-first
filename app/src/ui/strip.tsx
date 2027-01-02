/** On iPhone Duo the clock sits in a strip at the side. The tab for Translate is under it, on every page. */

import { requireNativeView, requireOptionalNativeModule } from 'expo';
import { router, usePathname } from 'expo-router';
import { useVerticalBarEdgeIOS } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, StyleSheet, View, type NativeSyntheticEvent, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { translateAgain } from '@/state/desk';

import { Icon, Words } from './parts';
import { gap, useTheme } from './theme';
import { useExtras } from './use-store';

type ClockProps = ViewProps & { onChange: (event: NativeSyntheticEvent<{ end: number }>) => void };
/** From modules/clock-strip. A live activity of another app, such as a timer, pushes the clock further down. */
const Clock = requireOptionalNativeModule('ClockStrip') ? requireNativeView<ClockProps>('ClockStrip') : null;
/** What the clock, signal and battery take until iOS says. */
const usualClock = 176;

/** Which side has the strip, or null on a phone without one. */
export function useStrip(): 'left' | 'right' | null {
  const edge = useVerticalBarEdgeIOS();
  return edge && (edge === 'leading' ? 'left' : 'right');
}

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
  const [clock, setClock] = useState(usualClock);
  if (!side) return null;
  const isHere = page === '/translate';
  const color = isHere ? theme.onAccent : theme.onKey;
  return (
    <>
      {Clock && (
        <Clock
          pointerEvents="none"
          style={StyleSheet.absoluteFill}
          onChange={({ nativeEvent: { end } }) => setClock(Math.ceil(end))}
        />
      )}
      {french && (
        <View
          accessibilityRole="tablist"
          style={[styles.tabs, { top: clock + gap.sm, [side]: 0, width: insets[side] }]}>
          <Pressable
            accessibilityRole="tab"
            accessibilityLabel="Translate"
            accessibilityState={{ selected: isHere }}
            onPress={() => !isHere && void openTranslate(page === '/read')}
            style={({ pressed }) => [
              styles.tab,
              {
                backgroundColor: isHere ? theme.accent : pressed ? theme.header : theme.key,
                borderColor: isHere ? theme.accent : theme.line,
              },
            ]}>
            <Icon name="turn" color={color} />
            {/* The strip has no room for larger letters. */}
            <Words kind="title" color={color} numberOfLines={1} maxFontSizeMultiplier={1} style={styles.name}>
              Translate
            </Words>
          </Pressable>
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  tabs: { position: 'absolute', paddingHorizontal: 6 },
  tab: { height: 52, alignItems: 'center', justifyContent: 'center', gap: 4, borderWidth: 2 },
  name: { fontSize: 11, lineHeight: 13 },
});
