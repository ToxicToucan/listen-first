/** A text while it is read: the sentence has a light behind it, and the word that is said a brighter one. */

import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';

import type { Section } from '@/domain/doc';
import type { Line } from '@/domain/text';
import { jumpTo, removeSection, textSizes } from '@/state/desk';

import { BackKeys } from './back-keys';
import { Key, Words } from './parts';
import { fonts, gap, useTheme, widestText } from './theme';
import { useDesk, useNarrationPart } from './use-desk';

type Item = { key: string; from: number; lines: Line[]; section?: { section: Section; number: number } };

function itemsOf(lines: Line[], sections: Section[]): Item[] {
  const items: Item[] = [];
  let shown = '';
  lines.forEach((line, number) => {
    const last = items.at(-1);
    if (last && last.lines.length > 0 && last.lines[0].para === line.para) return void last.lines.push(line);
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
    items.push({ key: line.para, from: number, lines: [line] });
  });
  return items;
}

export function TextView({ top }: { top?: React.ReactElement | undefined }) {
  const theme = useTheme();
  const { lines, sections, textSize } = useDesk();
  const items = useMemo(() => itemsOf(lines, sections), [lines, sections]);
  const line = useNarrationPart((now) => now.line);
  const list = useRef<FlatList<Item>>(null);
  const height = useRef(0);
  const heights = useRef(new Map<string, number>());
  const [isFollowing, setFollowing] = useState(true);
  const active = items.findLastIndex((item) => item.lines.length > 0 && item.from <= line);

  const goTo = (isAnimated: boolean) => {
    const item = items[active];
    if (!item) return;
    // A long paragraph doesn't fit, so it goes to about where the sentence is in it.
    const before = item.lines.slice(0, line - item.from).reduce((sum, { text }) => sum + text.length, 0);
    const all = item.lines.reduce((sum, { text }) => sum + text.length, 0);
    const into = (before / Math.max(1, all)) * (heights.current.get(item.key) ?? 0);
    list.current?.scrollToIndex({
      index: active,
      animated: isAnimated,
      viewOffset: height.current * 0.28 - into,
    });
  };
  const go = useRef(goTo);
  useEffect(() => {
    go.current = goTo;
  });
  useEffect(() => {
    if (isFollowing) go.current(true);
  }, [line, isFollowing]);

  return (
    <View style={[styles.fill, { backgroundColor: theme.surface }]}>
      <FlatList
        ref={list}
        data={items}
        extraData={active}
        keyExtractor={({ key }) => key}
        ListHeaderComponent={top}
        contentContainerStyle={styles.content}
        initialNumToRender={12}
        windowSize={7}
        onLayout={({ nativeEvent }) => (height.current = nativeEvent.layout.height)}
        onScrollBeginDrag={() => setFollowing(false)}
        onScrollToIndexFailed={({ index, averageItemLength }) => {
          list.current?.scrollToOffset({ offset: index * averageItemLength, animated: false });
          setTimeout(() => go.current(false), 60);
        }}
        renderItem={({ item, index }) =>
          item.section ? (
            <SectionHead {...item.section} from={item.from} />
          ) : (
            <Paragraph
              item={item}
              at={index === active ? line - item.from : -1}
              size={textSizes[textSize]}
              onHeight={(value) => heights.current.set(item.key, value)}
            />
          )
        }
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
    onHeight,
  }: {
    item: Item;
    at: number;
    size: number;
    onHeight: (height: number) => void;
  }) {
    const theme = useTheme();
    const isHead = item.lines[0].isHead;
    return (
      <Text
        onLayout={({ nativeEvent }: LayoutChangeEvent) => onHeight(nativeEvent.layout.height)}
        accessibilityRole={isHead ? 'header' : undefined}
        style={[
          styles.paragraph,
          { color: theme.text, fontSize: size, lineHeight: Math.round(size * 1.6) },
          isHead && {
            fontFamily: fonts.head,
            fontSize: Math.round((size * 1.3) / 5.5) * 5.5,
            color: theme.heading,
          },
        ]}>
        {item.lines.map((line, number) => (
          <Text key={line.id}>
            {number > 0 && ' '}
            {number === at ? (
              <LitLine line={line} number={item.from + number} />
            ) : (
              <TapLine line={line} number={item.from + number} />
            )}
          </Text>
        ))}
      </Text>
    );
  },
  (a, b) => a.item === b.item && a.at === b.at && a.size === b.size,
);

/** Every word can be tapped, to go there. The space before a word belongs to it. */
const wordTexts = (line: Line, number: number, from: number, to: number) =>
  line.words.slice(from, to).map((word, at) => (
    <Text key={word.from} suppressHighlighting onPress={() => jumpTo(number, from + at)}>
      {line.text.slice(line.words[from + at - 1]?.to ?? 0, word.to)}
    </Text>
  ));

const TapLine = memo(function TapLine({ line, number }: { line: Line; number: number }) {
  return (
    <Text>
      {wordTexts(line, number, 0, line.words.length)}
      {line.text.slice(line.words.at(-1)?.to ?? 0)}
    </Text>
  );
});

/** The only part that is drawn again with every word. */
function LitLine({ line, number }: { line: Line; number: number }) {
  const theme = useTheme();
  const word = useNarrationPart((now) => (now.line === number ? now.word : -1));
  const { from = 0, to = 0 } = line.words[word] ?? {};
  return (
    <Text testID="lit-line" style={{ backgroundColor: theme.lit, color: theme.onLit }}>
      {wordTexts(line, number, 0, Math.max(0, word))}
      {line.text.slice(line.words[word - 1]?.to ?? 0, from)}
      <Text testID="lit-word" style={{ backgroundColor: theme.word, color: theme.onWord }}>
        {line.text.slice(from, to)}
      </Text>
      {wordTexts(line, number, word + 1, line.words.length)}
      {line.text.slice(line.words.at(-1)?.to ?? 0)}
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
