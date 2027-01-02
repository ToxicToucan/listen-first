/** The first page: Paste in front, other ways in under it, and what was read lately. */

import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Doc } from '@/domain/doc';
import { openDoc, readRecent, removeDoc, toggleNext, type Desk } from '@/state/desk';
import { Dock } from '@/ui/dock';
import { VoiceOffer } from '@/ui/phone-voices';
import { Note } from '@/ui/note';
import { UnderClock } from '@/ui/page';
import type { IconName } from '@/ui/icons';
import { Box, Icon, Key, Row, Words } from '@/ui/parts';
import { PasteKey } from '@/ui/paste';
import { pickFile, takePhoto } from '@/ui/pick';
import { useStrip } from '@/ui/back';
import { openTranslate } from '@/ui/strip';
import { gap, useTheme } from '@/ui/theme';
import { useDesk, useNarrationPart } from '@/ui/use-desk';
import { useExtras } from '@/ui/use-store';

/** So many texts show at first. Drawing two hundred takes a moment each time. */
const few = 15;

/** Everything here starts something new. The order is the owner's. */
const ways: { name: string; says: string; icon: IconName; open: () => void }[] = [
  { name: 'Write', says: 'Write something to hear', icon: 'write', open: () => router.push('/write') },
  {
    name: 'Comic',
    says: 'Pick the pages of a comic',
    icon: 'comic',
    open: () => void takePhoto('library', { kind: 'comic' }),
  },
  { name: 'File', says: 'Open a file', icon: 'file', open: () => void pickFile() },
  {
    name: 'Photo',
    says: 'Pick photos to read',
    icon: 'photo',
    open: () => void takePhoto('library', { kind: 'page' }),
  },
  { name: 'Camera', says: 'Take a photo of a page', icon: 'camera', open: () => void takePhoto('camera') },
  { name: 'Web', says: 'Open a website', icon: 'web', open: () => router.push('/web') },
];

export default function Home() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [isWhole, setWhole] = useState(false);
  const desk = useDesk();
  // What is heard goes on here, so it can also be stopped here.
  useFocusEffect(useCallback(() => readRecent(), []));
  // While nothing was opened yet, the keys say what they are. After that the room is worth more.
  const isNew = desk.isReady && desk.recent.length === 0;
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
        <View style={styles.head}>
          <Words kind="title" accessibilityRole="header" numberOfLines={1} style={styles.grow}>
            Alter Vox
          </Words>
          <Key label="Settings" icon="settings" onPress={() => router.push('/settings')} />
        </View>
        <PasteKey isLarge />
        <View style={styles.keys}>
          {ways.map(({ name, says, icon, open }) => (
            <View key={icon} style={styles.way}>
              <Key says={says} icon={icon} isTall onPress={open} style={styles.wide} />
              {isNew && (
                <Words kind="small" color={theme.onBackgroundMuted} numberOfLines={1} style={styles.name}>
                  {name}
                </Words>
              )}
            </View>
          ))}
        </View>
        <French />
        <VoiceOffer />
        <UpNext desk={desk} />
        {desk.recent.length > 0 ? (
          <Box title="Recent" isMain>
            {desk.recent.slice(0, isWhole ? undefined : few).map((doc) => (
              <RecentRow
                key={doc.id}
                doc={doc}
                isNext={desk.doc?.id === doc.id ? null : desk.next.includes(doc.id)}
              />
            ))}
            {!isWhole && desk.recent.length > few && (
              <View style={styles.more}>
                <Key label={`Show all ${desk.recent.length}`} onPress={() => setWhole(true)} />
              </View>
            )}
          </Box>
        ) : (
          <Words color={theme.onBackgroundMuted}>
            Copy some text or a link anywhere, come back and tap Paste. It starts reading at once. You can
            also share a page or a document to this app.
          </Words>
        )}
      </ScrollView>
      <UnderClock />
      {isHeard && <Dock insets={insets} />}
      <Note bottom={insets.bottom + (isHeard ? 120 : 18)} />
    </View>
  );
}

/** Only there while these extras are on. */
function French() {
  const { french, recordings } = useExtras();
  // On iPhone Duo these are in the strip with the clock.
  const hasTabs = useStrip() !== null;
  const recording = recordings && (
    <Key
      label="Recording"
      icon="speaker"
      says="Add a recording with its text"
      onPress={() => router.push('/recording')}
      style={styles.way}
    />
  );
  if (!french || hasTabs) return recording && <View style={styles.keys}>{recording}</View>;
  return (
    <>
      <View style={styles.keys}>
        <Key label="Translate" icon="turn" onPress={() => void openTranslate()} style={styles.way} />
        <Key label="My words" icon="notes" onPress={() => router.push('/words')} style={styles.way} />
      </View>
      {/* Three don't fit beside each other on a narrow phone. */}
      <View style={styles.keys}>
        <Key label="Lessons" icon="list" onPress={() => router.push('/course')} style={styles.way} />
        {recording}
      </View>
    </>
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
      <Icon name={doc.kind === 'pages' ? 'file' : doc.source ? 'speaker' : 'pad'} color={theme.muted} />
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
  more: { padding: gap.md },
  wide: { width: '100%', paddingHorizontal: 2 },
  name: { textAlign: 'center', marginTop: gap.sm, fontSize: 12 },
  side: { flexDirection: 'row', gap: gap.sm, paddingRight: gap.md },
  content: { gap: gap.lg, width: '100%', maxWidth: 640, alignSelf: 'center' },
  head: { flexDirection: 'row', alignItems: 'center', gap: gap.md },
  keys: { flexDirection: 'row', gap: gap.sm },
});
