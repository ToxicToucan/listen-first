/** Stands in for the whole app when the library doesn't open. */

import { StyleSheet, View } from 'react-native';

import { start } from '@/state/desk';

import { Key, Words } from './parts';
import { gap, useTheme } from './theme';

export function Shut() {
  const theme = useTheme();
  return (
    <View style={[styles.all, { backgroundColor: theme.background }]}>
      <Words kind="title">Your library didn’t open</Words>
      <Words color={theme.onBackground}>
        Your texts are still on this iPhone. Try again. If that doesn’t help, make some room on the iPhone or
        restart it, and don’t delete the app.
      </Words>
      <Key label="Try again" isMain onPress={() => void start().catch(() => undefined)} />
    </View>
  );
}

const styles = StyleSheet.create({
  all: { flex: 1, justifyContent: 'center', padding: gap.lg * 2, gap: gap.lg },
});
