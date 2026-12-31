/** Four colors of a theme in a row, to tell it at a glance. */

import { StyleSheet, View } from 'react-native';

import { useTheme, type Theme } from './theme';

export function Swatch({ theme: { background, surface, text, accent } }: { theme: Theme }) {
  const { muted } = useTheme();
  return (
    <View style={[styles.swatch, { borderColor: muted }]}>
      {[background, surface, text, accent].map((color, at) => (
        <View key={at} style={[styles.color, { backgroundColor: color }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  swatch: { flexDirection: 'row', borderWidth: 2 },
  color: { width: 14, height: 24 },
});
