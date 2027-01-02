/** A page of its own with a title, Back and boxes under each other. */

import type { ReactNode, Ref } from 'react';
import { Pressable, ScrollView, type ScrollViewInstance, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackKey } from './back';
import { Note } from './note';
import { Words } from './parts';
import { gap, useTheme } from './theme';

/** Keeps what scrolls away from under the clock. It comes after what scrolls. */
export function UnderClock() {
  const { top } = useSafeAreaInsets();
  const { background } = useTheme();
  return <View pointerEvents="none" style={[styles.clock, { height: top, backgroundColor: background }]} />;
}

type PageProps = {
  title: string;
  right?: ReactNode;
  /** What lies over the page, such as a sheet. */
  over?: ReactNode;
  /** Stays at the bottom, under what scrolls. */
  bar?: ReactNode;
  scroller?: Ref<ScrollViewInstance>;
  /** As wide as the screen, for what stands beside each other on an open iPhone Duo. */
  isWide?: boolean;
  /** It is as high as the screen, and what is in it scrolls by itself. */
  isFixed?: boolean;
  /** A tap where nothing is. */
  onEmpty?: () => void;
  children: ReactNode;
};

export function Page({ title, right, over, bar, scroller, isWide, isFixed, onEmpty, children }: PageProps) {
  const insets = useSafeAreaInsets();
  const room = {
    paddingTop: Math.max(insets.top, 20),
    paddingBottom: bar ? gap.lg : insets.bottom + (isFixed ? gap.md : 90),
    paddingLeft: gap.lg + insets.left,
    paddingRight: gap.lg + insets.right,
  };
  const all = (
    <>
      <View style={styles.head}>
        <BackKey />
        {title !== '' && (
          <Words
            kind="title"
            accessibilityRole="header"
            numberOfLines={isFixed ? 1 : undefined}
            style={styles.fill}>
            {title}
          </Words>
        )}
        {right}
      </View>
      {children}
    </>
  );
  return (
    <View style={styles.fill}>
      {isFixed ? (
        <View style={[styles.content, styles.fill, isWide && styles.wide, room]}>{all}</View>
      ) : (
        <ScrollView
          ref={scroller}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
          // The keyboard goes down with the finger.
          keyboardDismissMode="interactive"
          contentContainerStyle={[styles.content, isWide && styles.wide, room]}>
          {onEmpty ? (
            <Pressable accessible={false} onPress={onEmpty} style={styles.all}>
              {all}
            </Pressable>
          ) : (
            all
          )}
        </ScrollView>
      )}
      <UnderClock />
      {bar}
      {over}
      <Note bottom={insets.bottom + (bar ? 120 : 18)} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { gap: gap.lg, width: '100%', maxWidth: 640, alignSelf: 'center' },
  all: { gap: gap.lg },
  wide: { maxWidth: 1100 },
  clock: { position: 'absolute', top: 0, left: 0, right: 0 },
  head: { flexDirection: 'row', alignItems: 'center', gap: gap.md },
});
