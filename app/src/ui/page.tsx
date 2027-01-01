/** A page of its own with a title, Back and boxes under each other. */

import { router } from 'expo-router';
import type { ReactNode, Ref } from 'react';
import { ScrollView, type ScrollViewInstance, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Note } from './note';
import { Key, Words } from './parts';
import { gap } from './theme';

export const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

type PageProps = {
  title: string;
  right?: ReactNode;
  /** What lies over the page, such as a sheet. */
  over?: ReactNode;
  scroller?: Ref<ScrollViewInstance>;
  /** As wide as the screen, for what stands beside each other on an open iPhone Duo. */
  isWide?: boolean;
  children: ReactNode;
};

export function Page({ title, right, over, scroller, isWide, children }: PageProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.fill}>
      <ScrollView
        ref={scroller}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        // The keyboard goes down with the finger.
        keyboardDismissMode="interactive"
        contentContainerStyle={[
          styles.content,
          isWide && styles.wide,
          {
            paddingTop: Math.max(insets.top, 20),
            paddingBottom: insets.bottom + 90,
            paddingLeft: gap.lg + insets.left,
            paddingRight: gap.lg + insets.right,
          },
        ]}>
        <View style={styles.head}>
          <Key icon="back" says="Back" onPress={goBack} />
          <Words kind="title" accessibilityRole="header" style={styles.fill}>
            {title}
          </Words>
          {right}
        </View>
        {children}
      </ScrollView>
      {over}
      <Note bottom={insets.bottom + 18} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { gap: gap.lg, width: '100%', maxWidth: 640, alignSelf: 'center' },
  wide: { maxWidth: 1100 },
  head: { flexDirection: 'row', alignItems: 'center', gap: gap.md },
});
