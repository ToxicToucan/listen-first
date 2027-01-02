/** The list of what was read: the pinned ones on top, and what can be done with each. */

import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Doc } from '@/domain/doc';
import { goOn, openDoc, removeDoc, toggleNext, turnPin, type Desk } from '@/state/desk';

import { Box, Icon, Key, Row, Words } from './parts';
import { gap, keyLook, useTheme } from './theme';

/** So many texts show at first. Drawing two hundred takes a moment each time. */
const few = 15;

const saidOf = ({ done, minutes }: Doc) =>
  done >= 1
    ? 'Heard to the end'
    : done > 0
      ? `${Math.max(1, Math.round(minutes * (1 - done)))} min left`
      : `${minutes} min`;

/** The last text with the place in it, as one large key. */
export function GoOnKey({ desk: { doc: open, recent } }: { desk: Desk }) {
  const theme = useTheme();
  const doc = open ? recent.find(({ id }) => id === open.id) : recent[0];
  if (!doc || doc.done >= 1) return null;
  const near = doc.place?.near?.trim();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Go on with ${doc.title}. ${saidOf(doc)}`}
      onPress={() => void goOn()}
      style={({ pressed }) => [styles.goOn, { backgroundColor: theme.key }, keyLook(theme, pressed)]}>
      <Icon name="play" color={theme.onKey} size={1.5} />
      <View style={styles.grow}>
        <Words kind="head" color={theme.onKey} numberOfLines={1}>
          {doc.title}
        </Words>
        <Words kind="small" color={theme.onKey} numberOfLines={1}>
          {near ? `${saidOf(doc)} · “${near}…”` : saidOf(doc)}
        </Words>
      </View>
    </Pressable>
  );
}

export function Recent({ desk, onMore }: { desk: Desk; onMore: (doc: Doc) => void }) {
  const [isWhole, setWhole] = useState(false);
  const { recent, pins, next, doc: open } = desk;
  const pinned = pins.flatMap((id) => recent.find((doc) => doc.id === id) ?? []);
  const all = [...pinned, ...recent.filter(({ id }) => !pins.includes(id))];
  const shown = isWhole ? all : all.slice(0, Math.max(few, pinned.length));
  return (
    <Box
      title="Recent"
      isMain
      right={<Key icon="search" says="Search all texts" onPress={() => router.push('/search')} />}>
      {shown.map((doc) => (
        <RecentRow
          key={doc.id}
          doc={doc}
          isPinned={pins.includes(doc.id)}
          isNext={doc.id !== open?.id && next.includes(doc.id)}
          onMore={() => onMore(doc)}
        />
      ))}
      {shown.length < all.length && (
        <View style={styles.more}>
          <Key label={`Show all ${all.length}`} onPress={() => setWhole(true)} />
        </View>
      )}
    </Box>
  );
}

type RecentRowProps = { doc: Doc; isPinned: boolean; isNext: boolean; onMore: () => void };
function RecentRow({ doc, isPinned, isNext, onMore }: RecentRowProps) {
  const theme = useTheme();
  const said = [saidOf(doc), isNext && 'up next'].filter(Boolean).join(', ');
  return (
    <Row
      onPress={() => void openDoc(doc.id)}
      says={`${doc.title}. ${said}${isPinned ? ', pinned' : ''}`}
      side={
        <View style={styles.side}>
          <Key icon="dots" says={`More for ${doc.title}`} onPress={onMore} />
        </View>
      }>
      <Icon
        name={isPinned ? 'pin' : doc.kind === 'pages' ? 'file' : doc.source ? 'speaker' : 'pad'}
        color={isPinned ? theme.accent : theme.muted}
      />
      <View style={styles.grow}>
        <Words numberOfLines={2}>{doc.title}</Words>
        <Words kind="small" color={doc.done >= 1 ? theme.done : theme.muted}>
          {said}
        </Words>
      </View>
    </Row>
  );
}

/** What can be done with a text, for the sheet that comes up. */
export function RecentKeys({ doc, desk, onDone }: { doc: Doc; desk: Desk; onDone: () => void }) {
  const theme = useTheme();
  const isPinned = desk.pins.includes(doc.id);
  const isNext = desk.next.includes(doc.id);
  const after = (what: () => unknown) => () => {
    void what();
    onDone();
  };
  return (
    <View style={styles.keys}>
      <Words kind="head" color={theme.onBar} numberOfLines={2}>
        {doc.title}
      </Words>
      <Key
        label={isPinned ? 'Take the pin away' : 'Pin on top'}
        icon="pin"
        onPress={after(() => turnPin(doc.id))}
      />
      {desk.doc?.id !== doc.id && (
        <Key
          label={isNext ? 'Take out of up next' : 'Read next'}
          icon="next"
          onPress={after(() => toggleNext(doc.id))}
        />
      )}
      <Key label="Delete" icon="bin" onPress={after(() => removeDoc(doc))} />
    </View>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  goOn: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: gap.md,
    paddingHorizontal: gap.md,
    paddingVertical: gap.sm,
  },
  more: { padding: gap.md },
  side: { paddingRight: gap.md },
  keys: { gap: gap.sm, paddingBottom: gap.sm, width: '100%', maxWidth: 640, alignSelf: 'center' },
});
