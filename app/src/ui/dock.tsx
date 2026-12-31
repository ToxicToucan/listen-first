/** The bar that plays. It is always in the same place, and everything for listening is on it. */

import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { narrator, setSpeed, type Desk } from '@/state/desk';
import { speakers } from '@/voice/kokoro/speakers';
import { skipSeconds, speeds } from '@/voice/narrator';

import { Key, Words } from './parts';
import { gap, useTheme } from './theme';
import { useDesk, useNarration } from './use-desk';

/** The voice that is used, in a word or two. */
export function voiceName({ voice, pc }: Desk): string {
  if (voice.from === 'pc') return pc?.answer?.voices.find(({ id }) => id === voice.id)?.name ?? 'PC voice';
  if (voice.from === 'kokoro') return speakers.find(({ id }) => id === voice.id)?.name ?? 'Kokoro';
  return 'iPhone';
}

type Edges = { bottom: number; left?: number; right?: number };

/** Its color runs to the edges of the screen, and `insets` keep the keys clear of the camera and the clock. */
export function Dock({ insets }: { insets: Edges }) {
  const theme = useTheme();
  const desk = useDesk();
  const { status, line, isWaiting, isStandIn, isSilent, speed } = useNarration();
  const { length } = desk.lines;
  const isPlaying = status === 'playing';
  const said = isSilent
    ? 'No voice can read this'
    : isStandIn
      ? 'That voice doesn’t answer, so another reads'
      : isPlaying && isWaiting
        ? 'Getting the voice…'
        : status === 'finished'
          ? 'That was all of it'
          : length > 0
            ? `${Math.round((line / length) * 100)}% · ${voiceName(desk)}`
            : 'Nothing to read yet';
  const next = speeds[(speeds.indexOf(speed as 1) + 1) % speeds.length];
  return (
    <View
      style={[
        styles.dock,
        {
          backgroundColor: theme.bar,
          borderColor: theme.accent,
          paddingBottom: Math.max(14, insets.bottom),
          paddingLeft: 14 + (insets.left ?? 0),
          paddingRight: 14 + (insets.right ?? 0),
        },
      ]}>
      <Words kind="small" color={theme.muted} numberOfLines={1} accessibilityLiveRegion="polite">
        {said}
      </Words>
      <View style={styles.keys}>
        <Key
          icon="rewind"
          says={`Back ${skipSeconds} seconds`}
          onPress={() => narrator.skip(-skipSeconds)}
          style={styles.key}
        />
        <Key
          icon={isPlaying ? 'pause' : 'play'}
          says={isPlaying ? 'Pause' : 'Play'}
          isMain
          isDisabled={length === 0}
          onPress={() => (isPlaying ? narrator.pause() : narrator.play())}
          style={styles.play}
        />
        <Key
          icon="skip"
          says={`Forward ${skipSeconds} seconds`}
          onPress={() => narrator.skip(skipSeconds)}
          style={styles.key}
        />
        <Key
          label={`${speed}×`}
          says={`Speed ${speed}. Changes to ${next}`}
          onPress={() => setSpeed(next)}
          style={styles.speed}
        />
        <Key icon="speaker" says="Voices" onPress={() => router.push('/voices')} style={styles.key} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  dock: { borderTopWidth: 2, paddingTop: 9, gap: gap.sm },
  keys: { flexDirection: 'row', gap: gap.sm },
  key: { flexGrow: 1, flexBasis: 0, minHeight: 48, width: undefined },
  play: { flexGrow: 1.6, flexBasis: 0, minHeight: 48, width: undefined },
  speed: { flexGrow: 1.3, flexBasis: 0, paddingHorizontal: 0 },
});
