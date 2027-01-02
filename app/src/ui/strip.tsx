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

import { shortAddress } from '@/domain/address';
import { openDoc, translateAgain } from '@/state/desk';

import { goBack, useStrip } from './back';
import type { IconName } from './icons';
import { Icon, Words } from './parts';
import { gap, useTheme } from './theme';
import { useDesk } from './use-desk';
import { useExtras, useLastPlace } from './use-store';
import { turnVoices, useVoicesOpen } from './voice-sheet';

type ClockProps = ViewProps & { onChange: (event: NativeSyntheticEvent<{ end: number }>) => void };
/** From modules/clock-strip. A live activity of another app, such as a timer, pushes the clock further down. */
const Clock = requireOptionalNativeModule('ClockStrip') ? requireNativeView<ClockProps>('ClockStrip') : null;
/** What the clock, signal and battery take until iOS says. */
const usualClock = 176;
/** The bar that plays, without the room under it. */
const barHeight = 110;
/** How high a tab is. Below `loose` they also stand closer together. */
const [least, loose, most] = [34, 40, 52];

type Tab = {
  name: string;
  says?: string;
  icon: IconName;
  isHere?: boolean;
  isOff?: boolean;
  open: () => void;
};

/** All that was opened from it is closed, so Back doesn't go through it again. */
const goHome = () => (router.canDismiss() ? router.dismissAll() : router.replace('/'));

/** Opens the text that is read, or the one that was translated last, at its place. */
export async function openTranslate(isReading = false) {
  const line = await translateAgain(isReading);
  router.navigate({ pathname: '/translate', params: line < 0 ? {} : { line } });
}

/** Back to what was read last. It is lit while that is open. */
function useLastTab(page: string): Tab | null {
  const place = useLastPlace();
  const { doc: open, recent } = useDesk();
  if (!place) return null;
  if (place.kind === 'web') {
    const name = place.title || shortAddress(place.address);
    return {
      name,
      says: `Go back to the website ${name}`,
      icon: 'web',
      isHere: page === '/web',
      open: () => router.navigate('/web'),
    };
  }
  const isOpen = open?.id === place.id;
  const doc = isOpen ? open : recent.find(({ id }) => id === place.id);
  // It was deleted.
  if (!doc) return null;
  const icons = { text: 'pad', file: 'file', comic: 'comic', recording: 'speaker' } as const;
  return {
    name: doc.title,
    says: `Go back to ${doc.title}`,
    icon: icons[place.what] ?? 'pad',
    isHere: isOpen && page === '/read',
    open: () => (isOpen ? router.navigate('/read') : void openDoc(place.id)),
  };
}

export function StripTabs() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const side = useStrip();
  const { french } = useExtras();
  const page = usePathname();
  const isChoosing = useVoicesOpen();
  const last = useLastTab(page);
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
    // Lit while its sheet is open, and a second tap shuts that.
    { name: 'Voices', icon: 'speaker', isHere: isChoosing || page === '/voices', open: turnVoices },
    // The last one, so that the others never move when it comes.
    ...(last ? [last] : []),
  ];
  // The bar that plays runs under the strip, and a timer of another app pushes the clock down.
  const room = height - clock - gap.sm - barHeight - insets.bottom;
  const between = room / tabs.length - gap.sm < loose ? 4 : gap.sm;
  const tall = Math.max(least, Math.min(most, room / tabs.length - between));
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
        style={[styles.tabs, { gap: between, top: clock + gap.sm, [side]: 0, width: insets[side] }]}>
        {tabs.map(({ name, says, icon, isHere, isOff, open }) => {
          const color = isHere ? theme.onAccent : theme.onKey;
          return (
            <Pressable
              key={says ?? name}
              accessibilityRole={name === 'Back' ? 'button' : 'tab'}
              accessibilityLabel={says ?? name}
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
  tabs: { position: 'absolute', paddingHorizontal: 6 },
  off: { opacity: 0.45 },
  tab: { alignItems: 'center', justifyContent: 'center', gap: 3, borderWidth: 2, paddingHorizontal: 2 },
  name: { fontSize: 11, lineHeight: 13 },
});
