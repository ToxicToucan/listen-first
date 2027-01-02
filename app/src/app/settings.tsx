/** Everything that can be set, in one place. What has more to it is a page behind its row. */

import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { whenOf } from '@/domain/backup';
import { readLastBackup } from '@/state/backup';
import { buzz } from '@/state/buzz';
import { setBuzz, setPasteMode, setTextSize, textSizes, type Desk } from '@/state/desk';
import { voiceName } from '@/ui/dock';
import { Choices, ScreenChoice, SkipChoice, SpeedChoice } from '@/ui/listening';
import { Page } from '@/ui/page';
import { Box, Icon, Key, Row, Words } from '@/ui/parts';
import { Swatch } from '@/ui/swatch';
import { choiceName, gap, useTheme } from '@/ui/theme';
import { useDesk } from '@/ui/use-desk';
import { useBackups, useExtras } from '@/ui/use-store';

const sizeNames = ['XS', 'S', 'M', 'L', 'XL'];

export default function Settings() {
  const theme = useTheme();
  const desk = useDesk();
  const { last: byHand, lastAuto, hasFailed } = useBackups();
  const last = Math.max(byHand ?? 0, lastAuto ?? 0);
  useEffect(() => void readLastBackup(), []);
  const { french, sayFirst, known, sayings, send } = useExtras();
  const on = [
    french && 'French',
    sayFirst && 'Say it first',
    known && 'New, Learning, Known',
    sayings && 'Say it like this',
    send && 'Send to other apps',
  ]
    .filter(Boolean)
    .join(', ');
  const { version, ios } = Constants.expoConfig ?? {};
  return (
    <Page title="Settings">
      <Looks desk={desk} />
      <Box title="Reading">
        <View style={styles.choices}>
          <SpeedChoice color={theme.muted} />
          <SkipChoice color={theme.muted} />
          <ScreenChoice color={theme.muted} />
          <Choices color={theme.muted} name="Buzz when you tap">
            <Key
              label="Off"
              says="Buzz off"
              isOn={!desk.hasBuzz}
              onPress={() => setBuzz(false)}
              style={styles.key}
            />
            <Key
              label="On"
              says="Buzz on"
              isOn={desk.hasBuzz}
              onPress={() => {
                setBuzz(true);
                buzz('tap');
              }}
              style={styles.key}
            />
          </Choices>
          <Choices color={theme.muted} name="Something new while it reads">
            <Key
              label="Starts now"
              isOn={desk.pasteMode === 'new'}
              onPress={() => setPasteMode('new')}
              style={styles.key}
            />
            <Key
              label="Waits"
              isOn={desk.pasteMode === 'next'}
              onPress={() => setPasteMode('next')}
              style={styles.key}
            />
          </Choices>
          <Choices name="Size of the text" color={theme.muted}>
            {textSizes.map((size, at) => (
              <Key
                key={size}
                label={sizeNames[at]}
                says={`Text size ${at + 1} of ${textSizes.length}`}
                isOn={at === desk.textSize}
                onPress={() => setTextSize(at)}
                style={styles.key}
              />
            ))}
          </Choices>
          <Words
            style={{
              fontSize: textSizes[desk.textSize],
              lineHeight: Math.round(textSizes[desk.textSize] * 1.6),
            }}>
            This is how large it is.
          </Words>
        </View>
      </Box>
      <Box title="Extras">
        <Row onPress={() => router.push('/extras')} says={`Extras: ${on || 'all off'}`}>
          <Icon name="manage" color={theme.accent} />
          <View style={styles.grow}>
            <Words>French and more</Words>
            <Words kind="small" color={theme.muted}>
              {on ? `On: ${on}` : 'All off'}
            </Words>
          </View>
        </Row>
      </Box>
      <Box title="Your library">
        <Row
          onPress={() => router.push('/backup')}
          says={last ? `Backup: last saved ${whenOf(last)}` : 'Backup: nothing is saved yet'}>
          <Icon name="file" color={theme.accent} />
          <View style={styles.grow}>
            <Words>Save everything, or bring it back</Words>
            <Words kind="small" color={theme.muted}>
              {last ? `Last saved ${whenOf(last)}` : 'Nothing is saved yet'}
              {hasFailed && '. The copy by itself didn’t get through'}
            </Words>
          </View>
        </Row>
        <Row onPress={() => router.push('/deleted')} says="Deleted texts">
          <Icon name="bin" color={theme.accent} />
          <View style={styles.grow}>
            <Words>Deleted texts</Words>
            <Words kind="small" color={theme.muted}>
              They wait until you empty it
            </Words>
          </View>
        </Row>
      </Box>
      <Words kind="small" color={theme.onBackgroundMuted}>
        {`Alter Vox ${version ?? ''}${ios?.buildNumber ? `, build ${ios.buildNumber}` : ''}`}
      </Words>
    </Page>
  );
}

/** The voice and the colors, each with a page of its own. */
function Looks({ desk }: { desk: Desk }) {
  const theme = useTheme();
  const isGone = desk.voice.from === 'pc' && (desk.pc?.state === 'gone' || desk.pc?.state === 'key');
  const where =
    desk.voice.from === 'phone'
      ? 'The iPhone’s own voice'
      : isGone
        ? 'Your PC doesn’t answer. The iPhone reads until then'
        : desk.voice.from === 'pc'
          ? 'On your PC'
          : 'On this iPhone';
  const isOwn = desk.hasOwnSound && desk.doc;
  return (
    <Box title="Voice and colors" isMain>
      <Row onPress={() => router.push('/voices')} says={`Voice: ${voiceName(desk)}. ${where}`}>
        <Icon name="speaker" color={theme.accent} />
        <View style={styles.grow}>
          <Words>{voiceName(desk)}</Words>
          <Words kind="small" color={isGone ? theme.danger : theme.muted}>
            {isOwn ? `${where}, only for “${desk.doc!.title}”` : where}
          </Words>
        </View>
      </Row>
      <Row onPress={() => router.push('/colors')} says={`Colors: ${choiceName(desk.theme)}`}>
        <Swatch theme={theme} />
        <Words style={styles.grow}>{choiceName(desk.theme)}</Words>
      </Row>
    </Box>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  choices: { padding: gap.md, gap: gap.md },
  key: { flexGrow: 1, flexBasis: 0, paddingHorizontal: 0, width: undefined },
});
