/** Picks a theme. The words on top show at once how the light looks in it. */

import { StyleSheet, Text, useColorScheme, View } from 'react-native';

import { setTheme } from '@/state/desk';
import { Page } from '@/ui/page';
import { Box, Icon, Row, Words } from '@/ui/parts';
import { Swatch } from '@/ui/swatch';
import { choiceName, gap, resolveTheme, themeIds, useTheme } from '@/ui/theme';
import { useDesk } from '@/ui/use-desk';

export default function Colors() {
  const theme = useTheme();
  const phoneIsDark = useColorScheme() !== 'light';
  const { theme: picked } = useDesk();
  const current = themeIds.find((id) => id === picked) ?? 'auto';
  return (
    <Page title="Colors">
      <Box title="How it reads">
        <Words style={styles.words}>
          What was read stays plain.{' '}
          <Text style={{ backgroundColor: theme.lit, color: theme.onLit }}>
            The sentence is lit, and the{' '}
            <Text style={{ backgroundColor: theme.word, color: theme.onWord }}>word</Text> is brighter.
          </Text>
        </Words>
      </Box>
      <Box title="Theme" isMain>
        {(['auto', ...themeIds] as const).map((choice) => (
          <Row
            key={choice}
            isOn={choice === current}
            says={choiceName(choice)}
            onPress={() => setTheme(choice)}>
            <Swatch theme={resolveTheme(choice, phoneIsDark)} />
            <View style={styles.grow}>
              <Words>{choiceName(choice)}</Words>
              {choice === 'auto' && (
                <Words kind="small" color={theme.muted}>
                  Beige by day, Midnight in dark mode
                </Words>
              )}
            </View>
            {choice === current && <Icon name="done" color={theme.done} />}
          </Row>
        ))}
      </Box>
      <Words kind="small" color={theme.onBackgroundMuted}>
        One Dark Pro, Dracula, SynthWave ’84, Catppuccin, Tokyo Night, Gruvbox, Nord, Monokai, Rosé Pine and
        Solarized Light are based on the open-source editor themes with those names. Their makers are not
        connected with this app.
      </Words>
    </Page>
  );
}

const styles = StyleSheet.create({
  words: { padding: gap.md },
  grow: { flex: 1 },
});
