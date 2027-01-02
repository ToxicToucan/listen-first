/** Record a sentence, and hear it next to the French voice. It is on Translate, while its extra is on. */

import { useEffect } from 'react';
import { AppState, StyleSheet, View } from 'react-native';

import { narrator } from '@/state/desk';
import { endRecording, leaveMyVoice, mySample, playMine, record } from '@/state/my-voice';

import { Box, Key, Words } from './parts';
import { gap, useTheme } from './theme';
import { useNarrationPart } from './use-desk';
import { useMyVoice } from './use-store';

export function MyVoice({ french }: { french: string }) {
  const theme = useTheme();
  const { step, take, problem } = useMyVoice();
  const isPlaying = useNarrationPart(({ sample }) => sample === mySample);
  useEffect(() => {
    // Nothing is recorded while the app isn't in front.
    const away = AppState.addEventListener(
      'change',
      (state) => state === 'background' && void endRecording(french),
    );
    return () => {
      away.remove();
      leaveMyVoice(french);
    };
  }, [french]);
  const isOn = step === 'recording';
  const hasTake = take?.text === french && step === 'quiet';
  return (
    <Box title="Say it yourself" isPicked={isOn}>
      <View style={styles.words}>
        <Words color={problem ? theme.danger : theme.muted} accessibilityLiveRegion="polite">
          {problem ??
            (isOn
              ? 'The microphone is on. Say the French, then tap Stop.'
              : hasTake
                ? 'Hear yourself, or the French and then you.'
                : 'Record the French sentence, then hear it next to the voice.')}
        </Words>
        <View style={styles.keys}>
          <Key
            label={isOn ? 'Stop' : hasTake ? 'Again' : 'Record'}
            icon={isOn ? 'stop' : 'record'}
            says={isOn ? 'Stop recording' : 'Record yourself'}
            isMain={isOn || !hasTake}
            isDisabled={step === 'starting' || step === 'ending'}
            feel="hold"
            onPress={() => void (isOn ? endRecording(french) : record(french))}
            style={styles.key}
          />
          {hasTake &&
            (isPlaying ? (
              <Key label="Pause" icon="pause" onPress={() => narrator.hush()} style={styles.both} />
            ) : (
              <>
                <Key
                  label="You"
                  icon="play"
                  says="Play what you said"
                  onPress={() => playMine(french, 'me')}
                  style={styles.key}
                />
                <Key
                  label="Both"
                  icon="play"
                  says="Play the French, then what you said"
                  isMain
                  onPress={() => playMine(french, 'both')}
                  style={styles.key}
                />
              </>
            ))}
        </View>
      </View>
    </Box>
  );
}

const styles = StyleSheet.create({
  words: { padding: gap.md, gap: gap.md },
  keys: { flexDirection: 'row', gap: gap.sm },
  key: { flexGrow: 1, flexBasis: 0, paddingHorizontal: 4 },
  both: { flexGrow: 2, flexBasis: gap.sm, paddingHorizontal: 4 },
});
