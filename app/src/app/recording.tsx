/** Adds a recording, such as an episode of a podcast, with its text. It opens on Translate. */

import * as DocumentPicker from 'expo-document-picker';
import { router } from 'expo-router';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { adding } from '@/state/adding';
import {
  leaveRecording,
  makeRecording,
  stopRecording,
  takeOwnText,
  takeParts,
  takeWhatWasHeard,
} from '@/state/recording';
import { Choices } from '@/ui/listening';
import { Page } from '@/ui/page';
import { Box, Key, Words } from '@/ui/parts';
import { PasteKey } from '@/ui/paste';
import { gap, useTheme } from '@/ui/theme';
import { useAdding, useExtras } from '@/ui/use-store';

const pick = async (type: string[]) => {
  const { assets } = await DocumentPicker.getDocumentAsync({
    type,
    copyToCacheDirectory: true,
    multiple: true,
  });
  if (assets) await takeParts(assets.map(({ uri, name, mimeType }) => ({ file: uri, name, type: mimeType })));
};

export default function RecordingPage() {
  const theme = useTheme();
  const { waiting, sound, text, language, step, share, problem, isOther } = useAdding();
  const { french } = useExtras();
  useEffect(() => {
    if (waiting.length > 0) void takeParts(waiting);
  }, [waiting]);
  useEffect(() => leaveRecording, []);

  const open = (isOpen: boolean) => {
    if (isOpen) router.replace(french ? { pathname: '/translate', params: { line: 0 } } : '/read');
  };
  const isBusy = step !== 'pick';
  const percent = `${Math.round(share * 100)}%`;
  return (
    <Page title="Add a recording">
      <Words color={theme.onBackgroundMuted}>
        A podcast episode or anything else that was recorded, with its words lit as they are said. It all
        stays on your iPhone.
      </Words>
      <Box title="1. The recording" isMain>
        <View style={styles.words}>
          <Words>{sound ? sound.name : 'An audio or video file. You can also share one to this app.'}</Words>
          <Key
            label={sound ? 'Pick another' : 'Pick a file'}
            icon="file"
            isMain={!sound}
            isDisabled={isBusy}
            onPress={() => void pick(['audio/*', 'video/*'])}
          />
        </View>
      </Box>
      <Box title="2. Its text, if you have it">
        <View style={styles.words}>
          <Words>
            {text
              ? `${text.name}. “${text.paragraphs[0].text.slice(0, 80)}…”`
              : 'The transcript from the podcast’s page, or subtitles. Without one, the iPhone writes down what it hears, which has mistakes.'}
          </Words>
          <View style={styles.keys}>
            {text ? (
              <Key
                label="Without this text"
                isDisabled={isBusy}
                onPress={() => adding.set({ text: null, problem: null, isOther: false })}
                style={styles.key}
              />
            ) : (
              !isBusy && (
                <>
                  <PasteKey onText={(pasted) => takeOwnText(pasted)} />
                  <Key
                    label="From a file"
                    icon="file"
                    onPress={() => void pick(['*/*'])}
                    style={styles.key}
                  />
                </>
              )
            )}
          </View>
          {!text?.words && (
            <Choices name="Spoken in" color={theme.muted}>
              {(['fr', 'en'] as const).map((one) => (
                <Key
                  key={one}
                  label={one === 'fr' ? 'French' : 'English'}
                  isOn={one === language}
                  isDisabled={isBusy}
                  onPress={() => adding.set({ language: one })}
                  style={styles.key}
                />
              ))}
            </Choices>
          )}
        </View>
      </Box>
      {problem && (
        <Box title="That didn’t work">
          <View style={styles.words}>
            <Words>{problem}</Words>
            {isOther && <Key label="Use what was heard" onPress={() => void takeWhatWasHeard().then(open)} />}
          </View>
        </Box>
      )}
      {isBusy ? (
        <>
          <StayOn />
          <Words color={theme.onBackground} accessibilityLiveRegion="polite">
            {step === 'keep' ? `Getting the sound ready… ${percent}` : `Listening for the words… ${percent}`}
          </Words>
          <Words kind="small" color={theme.onBackgroundMuted}>
            Keep the app open until it is done.
          </Words>
          <Key label="Stop" icon="stop" onPress={stopRecording} />
        </>
      ) : (
        <Key
          label={text ? 'Put them together' : 'Write it down'}
          isMain={!!sound}
          isDisabled={!sound}
          isTall
          onPress={() => void makeRecording().then(open)}
        />
      )}
    </Page>
  );
}

/** iOS lets an app that isn't in front work for a few seconds only. */
function StayOn() {
  useEffect(() => {
    const awake = activateKeepAwakeAsync('recording').catch(() => undefined);
    return () => void awake.then(() => deactivateKeepAwake('recording')).catch(() => undefined);
  }, []);
  return null;
}

const styles = StyleSheet.create({
  words: { padding: gap.md, gap: gap.md },
  keys: { flexDirection: 'row', gap: gap.sm, flexWrap: 'wrap' },
  key: { flexGrow: 1 },
});
