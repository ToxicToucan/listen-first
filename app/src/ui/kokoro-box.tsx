/** Getting Kokoro, and choosing who talks with it. */

import { useSyncExternalStore } from 'react';
import { StyleSheet, View } from 'react-native';

import { addKokoro, dropKokoro, pickVoice, type Desk } from '@/state/desk';
import { kokoroState, megabytes, onKokoro, stopKokoro } from '@/voice/kokoro/files';
import { speakers } from '@/voice/kokoro/speakers';

import { Box, Key, VoiceRow, Words } from './parts';
import { gap, useTheme } from './theme';

export const useKokoro = () => useSyncExternalStore(onKokoro, kokoroState, kokoroState);

/** On Home it only offers the download. Once that is done, the voices are on their own page. */
export function KokoroBox({ desk, isOffer }: { desk: Desk; isOffer?: boolean }) {
  const theme = useTheme();
  const state = useKokoro();
  if (state.kind === 'none') return null;
  if (state.kind === 'ready') {
    if (isOffer) return null;
    return (
      <Box title="On this iPhone">
        {speakers.map(({ id, name, accent }) => (
          <VoiceRow
            key={id}
            name={name}
            says={accent}
            isOn={desk.voice.from === 'kokoro' && desk.voice.id === id}
            onPress={() => pickVoice({ from: 'kokoro', id })}
          />
        ))}
        <View style={styles.words}>
          <Key label={`Remove these voices (${megabytes} MB)`} onPress={dropKokoro} />
        </View>
      </Box>
    );
  }
  return (
    <Box title={isOffer ? 'Get a better voice' : 'On this iPhone'}>
      <View style={styles.words}>
        {state.kind === 'loading' ? (
          <>
            <Words>
              Getting the voices, {Math.round(state.done * 100)}% of {megabytes} MB
            </Words>
            <View style={[styles.bar, { borderColor: theme.line }]}>
              <View style={[styles.done, { backgroundColor: theme.accent, width: `${state.done * 100}%` }]} />
            </View>
            <Words color={theme.muted}>You can listen meanwhile.</Words>
            <Key label="Stop" onPress={stopKokoro} />
          </>
        ) : state.kind === 'preparing' ? (
          <Words>Getting them ready for this iPhone. This is only needed once.</Words>
        ) : (
          <>
            {state.kind === 'failed' && <Words color={theme.danger}>That didn’t work. {state.reason}</Words>}
            <Words>
              Six natural voices, British and American. They run on the iPhone itself, also without internet.
            </Words>
            <Key
              isMain
              label={state.kind === 'failed' ? 'Try again' : `Download (${megabytes} MB)`}
              onPress={() => void addKokoro()}
            />
          </>
        )}
      </View>
    </Box>
  );
}

const styles = StyleSheet.create({
  words: { padding: gap.md, gap: gap.md },
  bar: { height: 14, borderWidth: 2 },
  done: { height: '100%' },
});
