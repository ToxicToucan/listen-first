/** A sentence in French and English. Words that belong together have one color on both sides. */

import { useEffect, useMemo, useRef, useState, type ComponentProps, type RefObject } from 'react';
import {
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Language } from '@/domain/language';
import type { Piece } from '@/domain/phrases';
import { matchOf, tapLight, tapsOn, type Tap, type Tapped } from '@/domain/taps';

import { fitBoth, type Translation } from '@/domain/translation';
import { smallOf } from '@/domain/under';

import { textSizes, turnUnder } from '@/state/desk';
import { linesOfOne, placeIn, stopOne } from '@/state/one';
import { buzz } from '@/state/buzz';

import { Box, Key, Words } from './parts';
import { rowsOf, useRows, type Rows } from './rows';
import { SelectText } from './select-text';
import { gap, useTheme } from './theme';
import { useDesk, useNarrationPart } from './use-desk';
import { useDeck } from './use-store';

type Range = { from: number; to: number };

/** A word with the line of the deck it is in. */
export type Lined = Range & { line: number };
export const linedIn = (found: Translation | null | undefined): Lined[] =>
  found?.words.flatMap(({ from, to, line }) => (line === null ? [] : { from, to, line })) ?? [];
/** The first deck has a line, the second one dots, and any other dashes. */
export const deckLine = (line: number | null | undefined) =>
  typeof line === 'number' && lines[Math.min(line, lines.length - 1)];
const lines = (['solid', 'dotted', 'dashed'] as const).map((textDecorationStyle) => ({
  textDecorationLine: 'underline' as const,
  textDecorationStyle,
}));

type Looks = {
  text: string;
  pieces: Piece[];
  colors: string[];
  lined: Lined[];
  lit: Range[];
  taps?: Tap[];
  onTap?: (tap: Tap) => void;
  onHold?: (tap: Tap) => void;
};
/** A part of a text in its colors. It is cut where a color or a line starts or ends. */
function Spans({ text, pieces, colors, lined, lit, taps, onTap, onHold, from, to }: Looks & Range) {
  const theme = useTheme();
  const cuts = [...pieces, ...lined, ...lit, ...(taps ?? [])]
    .flatMap((one) => [one.from, one.to])
    .filter((cut) => cut > from && cut < to);
  const edges = [...new Set([from, ...cuts, to])].sort((a, b) => a - b);
  const isIn = (at: number) => (one: Range) => one.from <= at && at < one.to;
  return edges.slice(0, -1).map((start, at) => {
    const phrase = pieces.find(isIn(start))?.phrase ?? -1;
    const tap = taps?.find(isIn(start));
    return (
      <Text
        key={start}
        suppressHighlighting
        onPress={tap && onTap && (() => onTap(tap))}
        onLongPress={tap && onHold && (() => onHold(tap))}
        style={[
          phrase >= 0 && { color: colors[phrase % colors.length] },
          deckLine(lined.find(isIn(start))?.line),
          lit.some(isIn(start)) && { backgroundColor: theme.phraseLit },
        ]}>
        {text.slice(start, edges[at + 1])}
      </Text>
    );
  });
}

export function Colored({
  text,
  pieces,
  colors,
  color,
  size,
  rowHeight = 1.5,
  rows,
  lined = [],
  lit = [],
  taps,
  onTap,
  held,
  onHold,
  onReach,
}: {
  text: string;
  pieces: Piece[];
  colors: string[];
  color: string;
  size: number;
  rowHeight?: number;
  /** With parts in them, the other language stands under the words. */
  rows?: Rows;
  /** Words with a line under them, in their own color. */
  lined?: Lined[];
  /** What is being said, or what belongs to it while the other language is said. */
  lit?: Range[];
  /** With these, each word can be tapped. */
  taps?: Tap[];
  onTap?: (tap: Tap) => void;
  /** Words that are held, with the iPhone's own handles to hold more of them. */
  held?: Held | null;
  onHold?: (tap: Tap) => void;
  /** Other words are held now, or none. */
  onReach?: (range: Range | null) => void;
}) {
  const theme = useTheme();
  const looks = { text, pieces, colors, lined, lit, taps, onTap, onHold };
  // The handles lie over letters in plain rows, so what is under the words waits meanwhile.
  if (rows?.parts && !held)
    return (
      <View>
        {rows.parts.map((row, at) => (
          <View key={at} style={[styles.unders, { height: rows.tall }]}>
            {row.map(({ from, to, under, left }) => {
              const isLit = lit.some((one) => one.from < to && one.to > from);
              const tap = taps?.find((one) => one.from >= from && one.from < to);
              return (
                <View key={from} style={{ marginLeft: left }}>
                  <Words
                    color={color}
                    numberOfLines={1}
                    style={{ fontSize: size, lineHeight: Math.round(size * rowHeight) }}>
                    <Spans {...looks} from={from} to={to} />
                  </Words>
                  <Words
                    color={theme.muted}
                    numberOfLines={1}
                    suppressHighlighting
                    onPress={tap && onTap && (() => onTap(tap))}
                    style={{ fontSize: smallOf(size), lineHeight: Math.round(smallOf(size) * 1.25) }}>
                    <Text style={isLit && { backgroundColor: theme.phraseLit }}>{under}</Text>
                  </Words>
                </View>
              );
            })}
          </View>
        ))}
      </View>
    );
  const words = (
    <Words
      selectable={!taps}
      color={color}
      style={{ fontSize: size, lineHeight: Math.round(size * rowHeight) }}>
      <Spans {...looks} from={0} to={text.length} />
    </Words>
  );
  if (!onHold) return words;
  return (
    <View>
      {words}
      {held && (
        // Its letters can't be seen, so the colors under it stay.
        <SelectText
          key={held.number}
          style={StyleSheet.absoluteFill}
          text={text}
          font="IBMPlexMono-Regular"
          size={size}
          lineHeight={Math.round(size * rowHeight)}
          color="transparent"
          tint={theme.accent}
          start={held.start.from}
          end={held.start.to}
          onSelect={({ nativeEvent: { from, to } }) => onReach?.(to > from ? { from, to } : null)}
        />
      )}
    </View>
  );
}

/** What is held. The handles start at `start`, and each time the app itself holds something the number is another. */
export type Held = Range & { side: Language; line?: number; start: Range; number: number };

/** What is around the two texts: the top of the page, the bars of the boxes, the bar that plays, and the gaps. */
const aroundTexts = { under: 374, beside: 284 };
/** From here on there is room for both beside each other. */
export const wideEnough = 760;
/** The padding and the edges of a box. */
const edgesOfBox = 2 * gap.md + 4;
/** The box that is in use. It has the strong edge, and only that one scrolls. */
export type BoxName = Language | 'literal';
export type Using = { used: BoxName | null; onUse: (box: BoxName | null) => void };
type Hear = (language: Language) => void;
type Holding = {
  held: Held | null;
  onHold: (tap: Tap) => void;
  onReach: (range: Range | null) => void;
} & Using;

const howToTap = 'Tap a word to hear it, and again for its meanings. Hold one to play or loop a part.';

/** A tap in a box takes it, and another where no word is lets go of it. */
export function UsedBox({
  name,
  used,
  onUse,
  style,
  ...rest
}: ComponentProps<typeof Box> & Using & { name: BoxName; style?: StyleProp<ViewStyle> }) {
  const isUsed = used === name;
  return (
    <Pressable
      accessible={false}
      onPress={() => {
        buzz('pick');
        onUse(isUsed ? null : name);
      }}
      style={style}>
      <Box {...rest} isPicked={isUsed} />
    </Pressable>
  );
}

/** One language, with keys to hear it. The word that is said is lit, and so is what it means on the other side. */
function Side({
  found,
  language,
  lined,
  size,
  width,
  height,
  onHear,
  tapped,
  onTap,
  held,
  onHold,
  onReach,
  used,
  onUse,
}: {
  found: Translation;
  language: Language;
  lined?: Lined[];
  size: number;
  width: number;
  /** So high is the text that is in view. A longer one scrolls, and goes along with the voice. */
  height: number;
  onHear: Hear;
  tapped: Tapped | null;
  onTap: (tap: Tap) => void;
} & Holding) {
  const theme = useTheme();
  const isFrench = language === 'fr';
  const sides = {
    fr: { text: found.french, pieces: found.frenchPieces },
    en: { text: found.english, pieces: found.englishPieces },
  };
  const { text, pieces } = sides[language];
  const other = isFrench ? 'en' : 'fr';
  const own = useSaid(text, language);
  const theirs = useSaid(sides[other].text, other);
  const lit = own ? [own] : theirs ? matchOf(found, other, theirs) : [];
  const light = tapped ? tapLight(tapped, language) : [];
  const taps = useMemo(() => tapsOn(found, language), [found, language]);

  const { under } = useDesk();
  const mine = held?.side === language ? held : null;
  const rows = useRows(text, found, language, width, size, under[language] && !mine);

  // The row that is lit stays in the middle, with what comes before and after it. A finger that scrolls stops that.
  const scroller = useRef<ScrollViewInstance>(null);
  const isTooTall = rows.count * rows.tall > height;
  // What was tapped here stays under the finger, for the second tap. The other side comes to it.
  const at = (lit[0] ?? (tapped?.tap.side === other ? light[0] : undefined))?.from ?? -1;
  const row = rows.at(at);
  const isQuiet = !own && !theirs;
  const [isFollowing, setFollowing] = useState(true);
  if (isQuiet && !isFollowing) setFollowing(true);
  useEffect(() => {
    if (row < 0 || !isFollowing) return;
    const y = (row + 0.5) * rows.tall + gap.md - (height + 2 * gap.md) / 2;
    scroller.current?.scrollTo({ y: Math.max(0, y), animated: true });
  }, [row, rows.tall, height, isFollowing]);
  return (
    <UsedBox
      name={language}
      used={used}
      onUse={onUse}
      title={isFrench ? 'French' : 'English'}
      right={
        <>
          <UnderKey box={language} />
          {own ? (
            <Key icon="pause" says="Stop" onPress={stopOne} />
          ) : (
            <Key
              icon="speaker"
              says={`Hear the ${isFrench ? 'French' : 'English'}`}
              onPress={() => onHear(language)}
            />
          )}
        </>
      }>
      <ScrollView
        ref={scroller}
        nestedScrollEnabled
        // Only the one in use scrolls, so a finger that means the page moves the page. At its end the page goes on.
        scrollEnabled={isTooTall && used === language}
        bounces={false}
        onScrollBeginDrag={() => setFollowing(false)}
        style={isTooTall && { height: height + 2 * gap.md }}
        contentContainerStyle={styles.words}>
        <Colored
          text={text}
          pieces={pieces}
          colors={theme.phrases}
          color={theme.text}
          size={size}
          rows={rows}
          lined={lined}
          lit={[...lit, ...light]}
          taps={taps}
          onTap={onTap}
          held={mine}
          onHold={onHold}
          onReach={onReach}
        />
      </ScrollView>
    </UsedBox>
  );
}

/** Where the word is that is said of this side, or null while it is quiet. */
function useSaid(text: string, language: Language): Range | null {
  const lines = useMemo(() => linesOfOne(text, language), [text, language]);
  const at = useNarrationPart(() => {
    const place = placeIn(lines, language);
    return place ? `${place.from} ${place.to}` : '';
  });
  if (!at) return null;
  const [from, to] = at.split(' ').map(Number);
  return { from, to };
}

const underNames = { fr: 'English', en: 'French', literal: 'English' };
/** Shows or hides the other language under the words of a box. */
export function UnderKey({ box }: { box: keyof typeof underNames }) {
  const { under } = useDesk();
  const name = underNames[box];
  return (
    <Key
      label={`+ ${name}`}
      says={`${name} under each word`}
      isOn={under[box]}
      onPress={() => turnUnder(box)}
      style={styles.under}
    />
  );
}

/** The French in its own order, with what each word or phrase literally means under it. */
export function LiteralWords({
  found,
  tapped,
  onTap,
  onHold,
}: {
  found: Translation;
  tapped: Tapped | null;
  onTap: (tap: Tap) => void;
  onHold: (tap: Tap) => void;
}) {
  const theme = useTheme();
  const { under } = useDesk();
  const { phrases: colors } = theme;
  return (
    <View style={styles.row}>
      {found.words.map((word) => (
        <Pressable
          key={word.from}
          accessibilityRole="button"
          accessibilityLabel={under.literal ? `${word.word}, ${word.short}` : word.word}
          accessibilityHint="Says it and lights it in both languages. Again opens its meanings"
          onPress={() => onTap({ from: word.from, to: word.to, side: 'fr', word })}
          onLongPress={() => onHold({ from: word.from, to: word.to, side: 'fr', word })}
          style={({ pressed }) => [
            styles.word,
            { borderColor: word === tapped?.tap.word ? theme.mainLine : 'transparent' },
            pressed && { backgroundColor: theme.header },
          ]}>
          <Words
            color={word.phrase >= 0 ? colors[word.phrase % colors.length] : theme.text}
            style={deckLine(word.line)}>
            {word.word}
          </Words>
          {under.literal && (
            <Words kind="small" color={theme.muted}>
              {word.short}
            </Words>
          )}
        </Pressable>
      ))}
    </View>
  );
}

export function TranslationView({
  found,
  tapped,
  onTap,
  onHear,
  page,
  ...holding
}: {
  found: Translation;
  /** The word that is lit on both sides. */
  tapped: Tapped | null;
  onTap: (tap: Tap, box?: BoxName) => void;
  onHear: Hear;
  /** It scrolls to both texts when one is said. */
  page: RefObject<ScrollViewInstance | null>;
} & Holding) {
  const theme = useTheme();
  const { all: decks } = useDeck();
  const lined = linedIn(found);
  const names = decks.flatMap(({ file }, at) =>
    lined.some(({ line }) => line === at) ? { name: file.name, line: at } : [],
  );
  const insets = useSafeAreaInsets();
  const { textSize, bothSteps, under } = useDesk();
  const window = useWindowDimensions();
  const [all, setAll] = useState({ y: 0, width: 0, height: 0 });
  const isBeside = all.width >= wideEnough;
  const width = (isBeside ? (all.width - gap.lg) / 2 : all.width) - edgesOfBox;
  const room = window.height - insets.top - insets.bottom - aroundTexts[isBeside ? 'beside' : 'under'];
  const { size, heights } = fitBoth([found.french, found.english], {
    width: Math.max(width, 100),
    height: room,
    largest: textSizes[textSize],
    isBeside,
    steps: bothSteps,
    tallOf: (at, size) => {
      const [text, side] = at === 0 ? ([found.french, 'fr'] as const) : ([found.english, 'en'] as const);
      const { count, tall } = rowsOf(text, found, side, Math.max(width, 100), size, under[side]);
      return count * tall;
    },
  });
  // The keys above stay in view when everything fits. A typed sentence has its box above, so there the page goes down.
  const isInView = all.y + all.height < window.height - insets.bottom;
  const top = isInView ? 0 : Math.max(0, all.y - gap.lg - insets.top);
  const isSaid = useNarrationPart(({ sample }) => sample === 'fr.0' || sample === 'en.0');
  useEffect(() => {
    if (isSaid) page.current?.scrollTo({ y: top, animated: true });
  }, [isSaid, page, top]);
  return (
    <>
      <View
        style={[styles.both, isBeside && styles.beside]}
        onLayout={({ nativeEvent: { layout } }) =>
          setAll({ y: layout.y, width: layout.width, height: layout.height })
        }>
        <View style={isBeside && styles.grow}>
          <Side
            found={found}
            language="fr"
            lined={lined}
            size={size}
            width={width}
            height={heights[0]}
            onHear={onHear}
            tapped={tapped}
            onTap={onTap}
            {...holding}
          />
        </View>
        <View style={isBeside && styles.grow}>
          <Side
            found={found}
            language="en"
            size={size}
            width={width}
            height={heights[1]}
            onHear={onHear}
            tapped={tapped}
            onTap={onTap}
            {...holding}
          />
        </View>
      </View>
      <UsedBox
        name="literal"
        used={holding.used}
        onUse={holding.onUse}
        title="Literal"
        right={<UnderKey box="literal" />}>
        <LiteralWords
          found={found}
          tapped={tapped}
          onTap={(tap) => onTap(tap, 'literal')}
          onHold={holding.onHold}
        />
        <Words kind="small" color={theme.muted} style={styles.hint}>
          {howToTap}
          {names.length > 0 && ' Words with a line are in '}
          {names.map(({ name, line }, at) => (
            <Text key={name}>
              {at > 0 && ' and '}
              <Text style={deckLine(line)}>{name}</Text>
            </Text>
          ))}
          {names.length > 0 && '.'}
        </Words>
      </UsedBox>
    </>
  );
}

const styles = StyleSheet.create({
  unders: { flexDirection: 'row' },
  under: { paddingHorizontal: 8 },
  both: { gap: gap.lg },
  beside: { flexDirection: 'row', alignItems: 'flex-start' },
  grow: { flex: 1 },
  words: { padding: gap.md },
  row: { flexDirection: 'row', flexWrap: 'wrap', padding: gap.sm, gap: 2 },
  word: {
    minHeight: 48,
    minWidth: 40,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    borderWidth: 2,
  },
  hint: { paddingHorizontal: gap.md, paddingBottom: gap.md },
});
