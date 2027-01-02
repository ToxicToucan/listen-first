/** A text while it is read: the sentence has a light behind it, and the word that is said a brighter one. */

import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';

import type { Section } from '@/domain/doc';
import type { Line } from '@/domain/text';
import { jumpTo, removeSection, reselect, select, setNever, tell, textSizes, unselect } from '@/state/desk';
import { placed } from '@/state/marks';
import { buzz } from '@/state/buzz';

import { BackKeys } from './back-keys';
import { useListPart } from './list-part';
import { Key, Words } from './parts';
import { SelectText } from './select-text';
import { fonts, gap, useTheme, widestText } from './theme';
import { useDesk, useNarrationPart } from './use-desk';
import { useExtras, useMarks } from './use-store';

type Item = {
  key: string;
  from: number;
  lines: Line[];
  /** The paragraph goes on in the next one. */
  isCut?: true;
  section?: { section: Section; number: number };
};

/** A text without paragraphs is cut for the list, or all of it would be drawn at once. */
const longest = 2400;

function itemsOf(lines: Line[], sections: Section[]): Item[] {
  const items: Item[] = [];
  let shown = '';
  let letters = 0;
  lines.forEach((line, number) => {
    const last = items.at(-1);
    const goesOn = !!last && last.lines.length > 0 && last.lines[0].para === line.para;
    if (goesOn && letters < longest) {
      letters += line.text.length;
      return void last.lines.push(line);
    }
    letters = line.text.length;
    const id = line.para.split('.')[0];
    const at = sections.findIndex((section) => section.id === id);
    if (sections.length > 1 && at >= 0 && id !== shown) {
      shown = id;
      items.push({
        key: `section ${id}`,
        from: number,
        lines: [],
        section: { section: sections[at], number: at + 1 },
      });
    }
    if (goesOn) last.isCut = true;
    items.push({ key: goesOn ? line.id : line.para, from: number, lines: [line] });
  });
  return items;
}

export function TextView({ top }: { top?: React.ReactElement | undefined }) {
  const theme = useTheme();
  const { lines, sections, textSize, selected } = useDesk();
  const { french, isHiding } = useExtras();
  const { all } = useMarks();
  const marked = useMemo(() => new Set(placed(all, lines).map((one) => one.line)), [all, lines]);
  const items = useMemo(() => itemsOf(lines, sections), [lines, sections]);
  const line = useNarrationPart((now) => now.line);
  const list = useRef<FlatList<Item>>(null);
  const height = useRef(0);
  const heights = useRef(new Map<string, number>());
  const [isFollowing, setFollowing] = useState(true);
  const active = items.findLastIndex((item) => item.lines.length > 0 && item.from <= line);
  const { start, number, addAbove, keepsPlace } = useListPart(active, isFollowing);
  const shown = useMemo(() => (start > 0 ? items.slice(start) : items), [items, start]);

  const goTo = (isAnimated: boolean) => {
    const item = items[active];
    if (!item) return;
    // A long paragraph doesn't fit, so it goes to about where the sentence is in it.
    const before = item.lines.slice(0, line - item.from).reduce((sum, { text }) => sum + text.length, 0);
    const all = item.lines.reduce((sum, { text }) => sum + text.length, 0);
    const into = (before / Math.max(1, all)) * (heights.current.get(item.key) ?? 0);
    if (active < start) return;
    list.current?.scrollToIndex({
      index: active - start,
      animated: isAnimated,
      viewOffset: height.current * 0.28 - into,
    });
  };
  const go = useRef(goTo);
  useEffect(() => {
    go.current = goTo;
  });
  // A little further it glides. On a longer way nothing would be drawn yet, so there it jumps.
  const latest = useRef({ active: -1, start: 0 });
  useEffect(() => {
    if (!isFollowing) return;
    const before = latest.current;
    go.current(before.start === start && before.active >= 0 && Math.abs(active - before.active) < 12);
    latest.current = { active, start };
  }, [line, active, start, isFollowing]);
  // A selection of a page that is gone means nothing.
  useEffect(() => () => unselect(false), []);
  const held = selected
    ? items.findLastIndex((item) => item.lines.length > 0 && item.from <= selected.line)
    : -1;

  return (
    <View style={[styles.fill, { backgroundColor: theme.surface }]}>
      <FlatList
        key={number}
        ref={list}
        data={shown}
        extraData={[active, held, isHiding, marked, start]}
        keyExtractor={({ key }) => key}
        ListHeaderComponent={start > 0 ? undefined : top}
        maintainVisibleContentPosition={keepsPlace}
        onStartReached={() => !isFollowing && addAbove()}
        contentContainerStyle={styles.content}
        initialNumToRender={12}
        windowSize={7}
        onLayout={({ nativeEvent }) => (height.current = nativeEvent.layout.height)}
        onScrollBeginDrag={({ nativeEvent }) => {
          setFollowing(false);
          if (nativeEvent.contentOffset.y < height.current * 2) addAbove();
        }}
        onScrollToIndexFailed={({ index, averageItemLength }) => {
          list.current?.scrollToOffset({ offset: index * averageItemLength, animated: false });
          setTimeout(() => go.current(false), 60);
        }}
        renderItem={({ item, index: at }) => {
          const index = at + start;
          return item.section ? (
            <SectionHead {...item.section} from={item.from} />
          ) : (
            <Paragraph
              item={item}
              at={index === active ? line - item.from : -1}
              size={textSizes[textSize]}
              isHeld={index === held}
              marked={marked}
              hides={
                french && isHiding ? (index === active ? 'rest' : index > active ? 'all' : 'none') : 'none'
              }
              onHeight={(value) => heights.current.set(item.key, value)}
            />
          );
        }}
      />
      <BackKeys isFollowing={isFollowing} onFollow={() => setFollowing(true)} />
    </View>
  );
}

const Paragraph = memo(
  function Paragraph({
    item,
    at,
    size,
    isHeld,
    marked,
    hides,
    onHeight,
  }: {
    item: Item;
    at: number;
    size: number;
    isHeld: boolean;
    /** Lines with a mark. */
    marked: Set<number>;
    /** What wasn't heard yet stays covered: all of it, or what comes after this line. */
    hides: 'none' | 'rest' | 'all';
    onHeight: (height: number) => void;
  }) {
    const theme = useTheme();
    const isHead = item.lines[0].isHead;
    const fontSize = isHead ? Math.round((size * 1.3) / 5.5) * 5.5 : size;
    const isHidden = (number: number) =>
      item.lines[number].language === 'fr' && (hides === 'all' || (hides === 'rest' && number > at));
    const words = (
      <Text
        onLayout={({ nativeEvent }: LayoutChangeEvent) => onHeight(nativeEvent.layout.height)}
        accessibilityRole={isHead ? 'header' : undefined}
        style={[
          styles.paragraph,
          { color: theme.text, fontSize: size, lineHeight: Math.round(size * 1.6) },
          isHead && { fontFamily: fonts.head, fontSize, color: theme.heading },
          item.isCut && styles.goesOn,
          isHeld && styles.under,
        ]}>
        {item.lines.map((line, number) => (
          <Text
            key={line.id}
            style={
              marked.has(item.from + number) && {
                textDecorationLine: 'underline',
                textDecorationColor: theme.accent,
              }
            }>
            {number > 0 && ' '}
            {number === at ? (
              <LitLine
                line={line}
                number={item.from + number}
                isHiding={hides === 'rest' && line.language === 'fr'}
              />
            ) : (
              <TapLine line={line} number={item.from + number} isHidden={isHidden(number)} />
            )}
          </Text>
        ))}
      </Text>
    );
    if (!isHeld) return words;
    return (
      <View>
        {words}
        <HeldText item={item} fontSize={fontSize} lineHeight={Math.round(size * 1.6)} />
      </View>
    );
  },
  (a, b) =>
    a.item === b.item &&
    a.at === b.at &&
    a.size === b.size &&
    a.isHeld === b.isHeld &&
    a.hides === b.hides &&
    a.marked === b.marked,
);

/** The same paragraph, with the iPhone's own handles and menu. */
function HeldText({ item, fontSize, lineHeight }: { item: Item; fontSize: number; lineHeight: number }) {
  const theme = useTheme();
  const { selected } = useDesk();
  const { isHead } = item.lines[0];
  const starts = item.lines.map((_, at) =>
    item.lines.slice(0, at).reduce((sum, { text }) => sum + text.length + 1, 0),
  );
  const text = item.lines.map((line) => line.text).join(' ');
  // Only what was held at first counts here. After that the handles say where it is.
  const [first] = useState(selected);
  if (!first) return null;
  const start = starts[first.line - item.from] ?? 0;
  return (
    <SelectText
      style={StyleSheet.absoluteFill}
      text={text}
      font={isHead ? 'DepartureMono-Regular' : 'IBMPlexMono-Regular'}
      size={fontSize}
      lineHeight={lineHeight}
      color={isHead ? theme.heading : theme.text}
      tint={theme.accent}
      start={start + first.from}
      end={start + first.to}
      onSelect={({ nativeEvent: { from, to } }) => {
        if (to <= from) return unselect();
        const at = Math.max(
          0,
          starts.findLastIndex((one) => one <= from),
        );
        reselect({
          line: item.from + at,
          from: from - starts[at],
          to: to - starts[at],
          text: text.slice(from, to),
        });
      }}
    />
  );
}

const hold = (line: Line, number: number, word: number) => {
  const { from, to } = line.words[word];
  // Without the signs around it.
  const [, before = '', bare = ''] =
    /^([^\p{L}\p{N}]*)(.*?)[^\p{L}\p{N}]*$/u.exec(line.text.slice(from, to)) ?? [];
  if (!bare) return;
  buzz('hold');
  select({ line: number, from: from + before.length, to: from + before.length + bare.length, text: bare });
};

/** What is never read can be brought back with a tap, and doesn't move the voice. */
const touch = (line: Line, number: number, word: number) => {
  buzz('tap');
  if (line.isSkipped) tell('This is never read.', () => setNever(line.text, false), 'Read it');
  else jumpTo(number, word);
};

/** Every word can be tapped, to go there, and held, to select it. The space before a word belongs to it. */
const wordTexts = (line: Line, number: number, from: number, to: number) =>
  line.words.slice(from, to).map((word, at) => (
    <Text
      key={word.from}
      suppressHighlighting
      onPress={() => touch(line, number, from + at)}
      onLongPress={() => hold(line, number, from + at)}>
      {line.text.slice(line.words[from + at - 1]?.to ?? 0, word.to)}
    </Text>
  ));

const TapLine = memo(function TapLine({
  line,
  number,
  isHidden,
}: {
  line: Line;
  number: number;
  isHidden: boolean;
}) {
  const theme = useTheme();
  return (
    <Text
      accessibilityLabel={isHidden ? 'Hidden until it is heard' : undefined}
      style={
        isHidden
          ? { color: theme.header, backgroundColor: theme.header }
          : line.isSkipped && { color: theme.muted, textDecorationLine: 'line-through' }
      }>
      {wordTexts(line, number, 0, line.words.length)}
      {line.text.slice(line.words.at(-1)?.to ?? 0)}
    </Text>
  );
});

/** The only part that is drawn again with every word. */
function LitLine({ line, number, isHiding }: { line: Line; number: number; isHiding: boolean }) {
  const theme = useTheme();
  const word = useNarrationPart((now) => (now.line === number ? now.word : -1));
  // Said a second time, it stays in sight.
  const [furthest, setFurthest] = useState(word);
  if (word > furthest) setFurthest(word);
  const seen = isHiding ? Math.max(word, furthest) + 1 : line.words.length;
  const { from = 0, to = 0 } = line.words[word] ?? {};
  return (
    <Text testID="lit-line" style={{ backgroundColor: theme.lit, color: theme.onLit }}>
      {wordTexts(line, number, 0, Math.max(0, word))}
      {line.text.slice(line.words[word - 1]?.to ?? 0, from)}
      <Text
        testID="lit-word"
        suppressHighlighting
        onLongPress={() => word >= 0 && hold(line, number, word)}
        style={{ backgroundColor: theme.word, color: theme.onWord }}>
        {line.text.slice(from, to)}
      </Text>
      {wordTexts(line, number, word + 1, seen)}
      <Text style={isHiding && { color: theme.lit }}>
        {wordTexts(line, number, Math.max(seen, word + 1), line.words.length)}
        {line.text.slice(line.words.at(-1)?.to ?? 0)}
      </Text>
    </Text>
  );
}

function SectionHead({ section, number, from }: { section: Section; number: number; from: number }) {
  const theme = useTheme();
  return (
    <View style={[styles.section, { borderColor: theme.line }]}>
      <Words kind="head" color={theme.muted} numberOfLines={1} style={styles.fill}>
        {`${number}. ${section.title}`}
      </Words>
      <Key icon="play" says={`Read section ${number}`} onPress={() => jumpTo(from)} />
      <Key icon="bin" says={`Delete section ${number}`} onPress={() => void removeSection(section.id)} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: {
    paddingHorizontal: gap.lg,
    paddingTop: 14,
    paddingBottom: 90,
    width: '100%',
    maxWidth: widestText + gap.lg * 2,
    alignSelf: 'center',
  },
  goesOn: { marginBottom: 0 },
  under: { opacity: 0 },
  paragraph: { fontFamily: fonts.body, marginBottom: 16 },
  section: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderTopWidth: 2,
    paddingTop: 12,
    marginTop: 8,
    marginBottom: 14,
  },
});
