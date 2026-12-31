/** A page of its own with a title, Back and boxes under each other. */

import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Note } from './note';
import { Key, Words } from './parts';
import { gap } from './theme';

export const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

export function Page({ title, right, children }: { title: string; right?: ReactNode; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.fill}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        // The keyboard goes down with the finger.
        keyboardDismissMode="interactive"
        contentContainerStyle={[
          styles.content,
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
      <Note bottom={insets.bottom + 18} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { gap: gap.lg, width: '100%', maxWidth: 640, alignSelf: 'center' },
  head: { flexDirection: 'row', alignItems: 'center', gap: gap.md },
});
