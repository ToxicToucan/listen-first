/** The first page: Paste in front, other ways in under it, and what was read lately. */

import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Doc } from '@/domain/doc';
import { openDoc, removeDoc, takeFiles, tell, toggleNext, type Desk } from '@/state/desk';
import { Dock, voiceName } from '@/ui/dock';
import { VoiceOffer } from '@/ui/phone-voices';
import { Note } from '@/ui/note';
import { Box, Icon, Key, Row, Words } from '@/ui/parts';
import { PasteChoice, PasteKey } from '@/ui/paste';
import { Swatch } from '@/ui/swatch';
import { choiceName, gap, useTheme } from '@/ui/theme';
import { useDesk, useNarrationPart } from '@/ui/use-desk';
import { useExtras } from '@/ui/use-store';

async function pickFile() {
  const { assets } = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true, multiple: true });
  if (assets?.length)
    await takeFiles(assets.map(({ uri, name, mimeType }) => ({ file: uri, name, type: mimeType })));
}

async function takePhoto(from: 'camera' | 'library') {
  if (from === 'camera' && !(await ImagePicker.requestCameraPermissionsAsync()).granted) {
    return tell('Alter Vox may not use the camera. You can change that in Settings, or pick a photo.');
  }
  const { assets } = await (from === 'camera'
    ? ImagePicker.launchCameraAsync()
    : ImagePicker.launchImageLibraryAsync({
        // Several pages come in the order they are tapped.
        allowsMultipleSelection: true,
        orderedSelection: true,
      }));
  if (assets?.length)
    await takeFiles(
      assets.map(({ uri, mimeType }) => ({ file: uri, name: 'Photo.jpg', type: mimeType ?? 'image/jpeg' })),
    );
}

export default function Home() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const desk = useDesk();
  // What is heard goes on here, so it can also be stopped here.
  const isHeard = useNarrationPart(({ status }) => status === 'playing' || status === 'paused');
  return (
    <View style={styles.fill}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: Math.max(insets.top, 20) + 8,
            paddingBottom: insets.bottom + 90,
            paddingLeft: gap.lg + insets.left,
            paddingRight: gap.lg + insets.right,
          },
        ]}>
        <PasteKey isLarge />
        <PasteChoice />
        <View style={styles.keys}>
          <Key
            label="File"
            says="Open a file"
            icon="file"
            onPress={() => void pickFile()}
            style={styles.way}
          />
          <Key
            label="Photo"
            says="Pick photos to read"
            icon="photo"
            onPress={() => void takePhoto('library')}
            style={styles.way}
          />
          <Key
            label="Camera"
            says="Take a photo of a page"
            icon="camera"
            onPress={() => void takePhoto('camera')}
            style={styles.way}
          />
        </View>
        <Choices desk={desk} />
        <French />
        <VoiceOffer />
        <UpNext desk={desk} />
        {desk.recent.length > 0 ? (
          <Box title="Recent" isMain>
            {desk.recent.map((doc) => (
              <RecentRow
                key={doc.id}
                doc={doc}
                isNext={desk.doc?.id === doc.id ? null : desk.next.includes(doc.id)}
              />
            ))}
          </Box>
        ) : (
          <Words color={theme.onBackgroundMuted}>
            Copy some text or a link anywhere, come back and tap Paste. It starts reading at once. You can
            also share a page or a document to this app.
          </Words>
        )}
      </ScrollView>
      {isHeard && <Dock insets={insets} />}
      <Note bottom={insets.bottom + (isHeard ? 120 : 18)} />
    </View>
  );
}

/** The voice and the colors, each with a page of its own. */
function Choices({ desk }: { desk: Desk }) {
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
  return (
    <Box title="Voice, colors and extras">
      <Row onPress={() => router.push('/voices')} says={`Voice: ${voiceName(desk)}. ${where}`}>
        <Icon name="speaker" color={theme.accent} />
        <View style={styles.grow}>
          <Words>{voiceName(desk)}</Words>
          <Words kind="small" color={isGone ? theme.danger : theme.muted}>
            {where}
          </Words>
        </View>
      </Row>
      <Row onPress={() => router.push('/colors')} says={`Colors: ${choiceName(desk.theme)}`}>
        <Swatch theme={theme} />
        <Words style={styles.grow}>{choiceName(desk.theme)}</Words>
      </Row>
      <Row onPress={() => router.push('/extras')} says="Extras: French, comics and more">
        <Icon name="manage" color={theme.accent} />
        <View style={styles.grow}>
          <Words>Extras</Words>
          <Words kind="small" color={theme.muted}>
            French, comics and more
          </Words>
        </View>
      </Row>
    </Box>
  );
}

/** Only there while the French extra is on. */
function French() {
  const { french } = useExtras();
  if (!french) return null;
  return (
    <View style={styles.keys}>
      <Key label="Translate" icon="turn" onPress={() => router.push('/translate')} style={styles.way} />
      <Key label="My words" icon="notes" onPress={() => router.push('/words')} style={styles.way} />
    </View>
  );
}

/** What is read after this one, by itself. */
function UpNext({ desk: { next, recent } }: { desk: Desk }) {
  const theme = useTheme();
  const docs = next.flatMap((id) => recent.find((doc) => doc.id === id) ?? []);
  if (docs.length === 0) return null;
  return (
    <Box title="Up next">
      {docs.map((doc, at) => (
        <Row
          key={doc.id}
          onPress={() => void openDoc(doc.id)}
          says={`Number ${at + 1}, ${doc.title}`}
          side={
            <View style={styles.side}>
              <Key
                icon="close"
                says={`Take ${doc.title} out of up next`}
                onPress={() => toggleNext(doc.id)}
              />
            </View>
          }>
          <Words kind="head" color={theme.accent}>
            {at + 1}
          </Words>
          <Words numberOfLines={2} style={styles.grow}>
            {doc.title}
          </Words>
        </Row>
      ))}
    </Box>
  );
}

function RecentRow({ doc, isNext }: { doc: Doc; isNext: boolean | null }) {
  const theme = useTheme();
  const left = Math.max(1, Math.round(doc.minutes * (1 - doc.done)));
  const said = doc.done >= 1 ? 'Heard to the end' : doc.done > 0 ? `${left} min left` : `${doc.minutes} min`;
  return (
    <Row
      onPress={() => void openDoc(doc.id)}
      says={`${doc.title}. ${said}`}
      side={
        <View style={styles.side}>
          {isNext !== null && (
            <Key
              icon="next"
              says={isNext ? `Take ${doc.title} out of up next` : `Read ${doc.title} next`}
              isOn={isNext}
              onPress={() => toggleNext(doc.id)}
            />
          )}
          <Key icon="bin" says={`Delete ${doc.title}`} onPress={() => void removeDoc(doc)} />
        </View>
      }>
      <Icon name={doc.kind === 'pages' ? 'file' : 'pad'} color={theme.muted} />
      <View style={styles.grow}>
        <Words numberOfLines={2}>{doc.title}</Words>
        <Words kind="small" color={doc.done >= 1 ? theme.done : theme.muted}>
          {said}
        </Words>
      </View>
    </Row>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  grow: { flex: 1 },
  way: { flex: 1, paddingHorizontal: 2 },
  side: { flexDirection: 'row', gap: gap.sm, paddingRight: gap.md },
  content: { gap: gap.lg, width: '100%', maxWidth: 640, alignSelf: 'center' },
  keys: { flexDirection: 'row', gap: gap.sm },
});
