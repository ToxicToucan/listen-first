/** What is being read: the text or the pages, with everything to press in one place. */

import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { PageLine } from '@/domain/pages';
import {
  clearPicks,
  finishPicking,
  guessPicks,
  narrator,
  renameDoc,
  setForAll,
  setTextSize,
  startPicking,
  textSizes,
  translateBegin,
} from '@/state/desk';
import { Dock } from '@/ui/dock';
import { Note } from '@/ui/note';
import { largest, PagesView, PickView } from '@/ui/pages-view';
import { Icon, Key, Words } from '@/ui/parts';
import { ComicKeys } from '@/ui/comic-keys';
import { SelectedKeys } from '@/ui/selected-keys';
import { AddKeys } from '@/ui/paste';
import { TextView } from '@/ui/text-view';
import { fonts, gap, useTheme } from '@/ui/theme';
import { BackKey, useStrip } from '@/ui/back';
import { useDesk, useNarrationPart } from '@/ui/use-desk';
import { useExtras, useMarks } from '@/ui/use-store';
import { rememberPlace } from '@/state/last-place';
import { placed, toggleMark } from '@/state/marks';

/** What A+ makes of a page with each tap. Two fingers go freely. */
const step = 1.35;

export default function Read() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const { doc, picking, pages, lines, textSize, isAwake, selected, isForAll } = useDesk();
  const { french } = useExtras();
  const hasTab = useStrip() !== null;
  // A comic can be shown in English.
  const [isTurned, setTurned] = useState(false);
  const [isNaming, setNaming] = useState(false);
  useAwake(isAwake);
  // More text or pages for what is open.
  const [isAdding, setAdding] = useState(false);
  const [isText, setText] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [isDrawing, setDrawing] = useState(false);
  // An open iPhone Duo has the page on the left and all keys on the right.
  const isWide = width >= 700 && width > height;
  const isPages = doc?.kind === 'pages';
  // A PDF has only its own pages.
  const canAdd = !!doc && !(isPages && doc.source);
  const isComic = !!pages[0]?.reading.comic;
  const id = doc?.id;
  const what = isPages ? (isComic ? 'comic' : 'file') : doc?.source ? 'recording' : 'text';
  useFocusEffect(useCallback(() => void (id && rememberPlace({ kind: 'text', id, what })), [id, what]));
  const isPicking = isPages && picking !== null && !!pages[picking];

  const resize = (by: number) => {
    if (isPages && !isText) setZoom(Math.min(largest, Math.max(1, zoom * step ** by)));
    else setTextSize(Math.min(textSizes.length - 1, Math.max(0, textSize + by)));
  };
  const order = () => startPicking((lines as PageLine[])[narrator.now.line]?.spots[0]?.page ?? 0);

  const title = (
    <View style={styles.head}>
      <BackKey />
      {isNaming && doc ? (
        <NameBox
          key={doc.id}
          name={doc.title}
          onDone={(name) => {
            setNaming(false);
            void renameDoc(doc.id, name);
          }}
        />
      ) : (
        // The name is its own key, because the row below has no room for one more.
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={doc?.title ?? 'Nothing open'}
          accessibilityHint="Changes the name"
          disabled={!doc}
          onPress={() => setNaming(true)}
          style={[styles.grow, styles.named]}>
          <Words kind="title" numberOfLines={isWide ? 4 : 1} style={styles.shrink}>
            {doc?.title ?? 'Nothing open'}
          </Words>
          {doc && (
            <View style={styles.pen}>
              <Icon name="pen" color={theme.onBackgroundMuted} />
            </View>
          )}
        </Pressable>
      )}
      {canAdd && !isNaming && (
        <Key label="Add" says="Add to the end of this" isOn={isAdding} onPress={() => setAdding(!isAdding)} />
      )}
    </View>
  );
  const tools = isPicking ? (
    <View style={styles.tools}>
      <Words kind="small" color={theme.onBackgroundMuted} style={styles.hint}>
        {isDrawing
          ? 'Draw a box with one finger. It becomes the next number.'
          : pages[picking].reading.order.length === 0
            ? `Tap the ${pages[picking].reading.comic ? 'bubbles' : 'columns'} in the order you want to hear them.`
            : 'What has no number is skipped.'}
      </Words>
      {!doc?.source && <ComicKeys />}
      <View style={styles.keys}>
        <Key label="Guess for me" onPress={guessPicks} style={styles.grow} />
        <Key label="Clear" onPress={clearPicks} isDisabled={pages[picking].reading.order.length === 0} />
        <Key
          icon="frame"
          says="Draw a box around what you want to hear"
          isOn={isDrawing}
          onPress={() => setDrawing(!isDrawing)}
        />
      </View>
      {doc.total > picking + 1 && !pages[picking].reading.comic && (
        <Key
          label={isForAll ? 'Same on the next pages: on' : 'Same on the next pages: off'}
          isOn={isForAll}
          onPress={() => setForAll(!isForAll)}
        />
      )}
      <Key
        label="Listen"
        icon="play"
        isMain
        onPress={finishPicking}
        isDisabled={pages[picking].reading.order.length === 0}
      />
    </View>
  ) : selected ? (
    <SelectedKeys />
  ) : (
    <View style={styles.keys}>
      <Key label="A−" says="Smaller" onPress={() => resize(-1)} />
      <Key label="A+" says="Larger" onPress={() => resize(1)} />
      {lines.length > 0 && (
        <Key icon="search" says="Find, marks and contents" onPress={() => router.push('/find')} />
      )}
      {lines.length > 0 && <MarkKey />}
      {/* On iPhone Duo it has a tab under the clock. */}
      {french && !hasTab && lines.length > 0 && (
        <Key
          label="Translate"
          says="Translate this sentence"
          style={styles.fits}
          onPress={() => router.push({ pathname: '/translate', params: { line: translateBegin() } })}
        />
      )}
      {french && isPages && !isText && pages.some(({ reading }) => reading.comic) && (
        <Key
          label={isTurned ? 'Français' : 'English'}
          says={isTurned ? 'Show the page in French' : 'Show the page in English'}
          onPress={() => setTurned(!isTurned)}
        />
      )}
      {isPages && (
        <Key label={isText ? 'Page' : 'Text'} onPress={() => setText(!isText)} style={styles.fitsShort} />
      )}
      {isPages && !isText && (
        <Key label="Order" says="Pick the order of the columns" onPress={order} style={styles.fitsShort} />
      )}
    </View>
  );
  const page = isPicking ? (
    <PickView key={picking} number={picking} isDrawing={isDrawing} />
  ) : isPages && !isText ? (
    <PagesView zoom={zoom} onZoom={setZoom} isTurned={isTurned && french} />
  ) : (
    <TextView key={doc?.id} />
  );

  if (isWide) {
    return (
      <View style={[styles.wide, { paddingLeft: insets.left, paddingRight: insets.right }]}>
        <View style={[styles.grow, { paddingTop: Math.max(insets.top, 8) }]}>{page}</View>
        <View style={[styles.side, { borderColor: theme.line, paddingTop: Math.max(insets.top, 20) }]}>
          <View style={styles.sideTop}>
            {title}
            {canAdd && isAdding && <AddKeys />}
            {tools}
          </View>
          {!isPicking && <Dock insets={{ bottom: insets.bottom }} />}
        </View>
        <Note bottom={18} />
      </View>
    );
  }
  const beside = { paddingLeft: insets.left, paddingRight: insets.right };
  return (
    <View style={[styles.grow, { paddingTop: Math.max(insets.top, 20) }]}>
      <View style={[styles.grow, beside]}>
        <View style={styles.top}>
          {title}
          {canAdd && isAdding && <AddKeys />}
          {!isPicking && tools}
        </View>
        <View style={styles.grow}>{page}</View>
        {isPicking && <View style={[styles.under, { paddingBottom: insets.bottom + 14 }]}>{tools}</View>}
      </View>
      {!isPicking && <Dock insets={insets} />}
      <Note bottom={insets.bottom + 120} />
    </View>
  );
}

/** Marks the line that is heard. It is down while that line has a mark. */
function MarkKey() {
  const { lines } = useDesk();
  const { all } = useMarks();
  const line = useNarrationPart((now) => now.line);
  const isMarked = useMemo(() => new Set(placed(all, lines).map((one) => one.line)), [all, lines]).has(line);
  return (
    <Key
      icon="flag"
      says={isMarked ? 'Take the mark of this line away' : 'Mark this line'}
      isOn={isMarked}
      onPress={() => toggleMark()}
    />
  );
}

/** Keeps the screen on while the voice reads, when that is switched on. */
function useAwake(isWanted: boolean) {
  const isOn = useNarrationPart((now) => now.status === 'playing') && isWanted;
  useEffect(() => {
    if (!isOn) return;
    void activateKeepAwakeAsync('reading').catch(() => undefined);
    return () => void deactivateKeepAwake('reading').catch(() => undefined);
  }, [isOn]);
}

function NameBox({ name, onDone }: { name: string; onDone: (name: string) => void }) {
  const theme = useTheme();
  const [text, setText] = useState(name);
  return (
    <TextInput
      value={text}
      onChangeText={setText}
      onBlur={() => onDone(text)}
      onSubmitEditing={() => onDone(text)}
      autoFocus
      selectTextOnFocus
      returnKeyType="done"
      accessibilityLabel="Name"
      style={[
        styles.name,
        { color: theme.text, backgroundColor: theme.surface, borderColor: theme.mainLine },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  name: {
    flex: 1,
    minHeight: 44,
    borderWidth: 2,
    paddingHorizontal: 10,
    fontFamily: fonts.body,
    fontSize: 17,
  },
  grow: { flex: 1 },
  shrink: { flexShrink: 1 },
  pen: { flexShrink: 0 },
  /** It takes what the other keys leave in the row, so none falls under it. */
  /** With these two the keys above a PDF stay in one row, so the page has more room. */
  fitsShort: { flexGrow: 1, flexBasis: 62, maxWidth: 100, paddingHorizontal: 0 },
  fits: { flexGrow: 1, flexBasis: 100, maxWidth: 140, paddingHorizontal: 4 },
  named: { flexDirection: 'row', alignItems: 'center', gap: gap.sm, minHeight: 44 },
  top: { paddingHorizontal: gap.lg, paddingBottom: gap.md, gap: gap.md },
  head: { flexDirection: 'row', alignItems: 'center', gap: gap.md },
  keys: { flexDirection: 'row', gap: gap.sm, flexWrap: 'wrap' },
  tools: { gap: gap.md },
  hint: { minHeight: 40 },
  under: { paddingHorizontal: gap.lg, paddingTop: gap.md },
  wide: { flex: 1, flexDirection: 'row' },
  side: { width: 330, borderLeftWidth: 2 },
  sideTop: { flex: 1, paddingHorizontal: 16, gap: gap.lg },
});
