/** A sentence in French and English. Words that belong together have one color on both sides. */

import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import {
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Language } from '@/domain/language';
import type { Piece } from '@/domain/phrases';
import { matchOf, tapLight, tapsOn, type Tap, type Tapped } from '@/domain/taps';
import { linesIn, startOf } from '@/domain/text';
import { fitBoth, lettersIn, rowOf, rowStarts, type Translation } from '@/domain/translation';

import { narrator, textSizes } from '@/state/desk';

import { Box, Key, Words } from './parts';
import { gap, useTheme } from './theme';
import { useDesk, useNarrationPart } from './use-desk';
import { useDeck } from './use-store';

type Range = { from: number; to: number };

export function Colored({
  text,
  pieces,
  colors,
  color,
  size,
  rowHeight = 1.5,
  lined = [],
  lit = [],
  taps,
  onTap,
}: {
  text: string;
  pieces: Piece[];
  colors: string[];
  color: string;
  size: number;
  rowHeight?: number;
  /** Words with a line under them, in their own color. */
  lined?: Range[];
  /** What is being said, or what belongs to it while the other language is said. */
  lit?: Range[];
  /** With these, each word can be tapped. */
  taps?: Tap[];
  onTap?: (tap: Tap) => void;
}) {
  const theme = useTheme();
  // It is cut where a color or a line starts or ends.
  const cuts = [...pieces, ...lined, ...lit, ...(taps ?? [])].flatMap(({ from, to }) => [from, to]);
  const edges = [...new Set([0, ...cuts, text.length])].sort((a, b) => a - b);
  const isIn = (at: number) => (one: Range) => one.from <= at && at < one.to;
  const parts = edges.slice(0, -1).map((from, at) => ({
    text: text.slice(from, edges[at + 1]),
    phrase: pieces.find(isIn(from))?.phrase ?? -1,
    isLined: lined.some(isIn(from)),
    isLit: lit.some(isIn(from)),
    tap: taps?.find(isIn(from)),
  }));
  return (
    <Words
      selectable={!taps}
      color={color}
      style={{ fontSize: size, lineHeight: Math.round(size * rowHeight) }}>
      {parts.map(({ text: part, phrase, isLined, isLit, tap }, at) => (
        <Text
          key={at}
          suppressHighlighting
          onPress={tap && onTap && (() => onTap(tap))}
          style={[
            phrase >= 0 && { color: colors[phrase % colors.length] },
            isLined && styles.lined,
            isLit && { backgroundColor: theme.phraseLit },
          ]}>
          {part}
        </Text>
      ))}
    </Words>
  );
}

/** What is around the two texts: the top of the page, the bars of the boxes, and the gaps. */
const aroundTexts = { under: 340, beside: 250 };
/** From here on there is room for both beside each other. */
export const wideEnough = 760;
/** The padding and the edges of a box. */
const edgesOfBox = 2 * gap.md + 4;
type Hear = (text: string, language: Language, isSlow: boolean) => void;

const howToTap = 'Tap a word to light it in both languages, and again for its meanings.';

/** One language, with keys to hear it. The word that is said is lit, and so is what it means on the other side. */
function Side({
  found,
  language,
  lined,
  size,
  height,
  width,
  onHear,
  tapped,
  onTap,
}: {
  found: Translation;
  language: Language;
  lined?: Range[];
  size: number;
  /** So high is the text that is in view. A longer one scrolls, and goes along with the voice. */
  height: number;
  width: number;
  onHear: Hear;
  tapped: Tapped | null;
  onTap: (tap: Tap) => void;
}) {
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

  // The row that is lit stays in the middle, with what comes before and after it. A finger that scrolls stops that.
  const scroller = useRef<ScrollViewInstance>(null);
  const starts = useMemo(() => rowStarts(text, lettersIn(width, size)), [text, width, size]);
  const isTooTall = starts.length * rowOf(size) > height;
  // What was tapped here stays under the finger, for the second tap. The other side comes to it.
  const at = (lit[0] ?? (tapped?.tap.side === other ? light[0] : undefined))?.from ?? -1;
  const row = starts.findLastIndex((start) => start <= at);
  const isQuiet = !own && !theirs;
  const [isFollowing, setFollowing] = useState(true);
  if (isQuiet && !isFollowing) setFollowing(true);
  useEffect(() => {
    if (row < 0 || !isFollowing) return;
    const y = (row + 0.5) * rowOf(size) + gap.md - (height + 2 * gap.md) / 2;
    scroller.current?.scrollTo({ y: Math.max(0, y), animated: true });
  }, [row, size, height, isFollowing]);
  return (
    <Box
      title={isFrench ? 'French' : 'English'}
      isMain={isFrench}
      right={
        <View style={styles.keys}>
          <Key
            label="Slower"
            says={`Hear the ${isFrench ? 'French' : 'English'} slower`}
            onPress={() => onHear(text, language, true)}
          />
          {own ? (
            <Key icon="pause" says="Stop" onPress={() => narrator.hush()} />
          ) : (
            <Key
              icon="speaker"
              says={`Hear the ${isFrench ? 'French' : 'English'}`}
              onPress={() => onHear(text, language, false)}
            />
          )}
        </View>
      }>
      <ScrollView
        ref={scroller}
        nestedScrollEnabled
        scrollEnabled={isTooTall}
        onScrollBeginDrag={() => setFollowing(false)}
        style={isTooTall && { height: height + 2 * gap.md }}
        contentContainerStyle={styles.words}>
        <Colored
          text={text}
          pieces={pieces}
          colors={theme.phrases}
          color={theme.text}
          size={size}
          lined={lined}
          lit={[...lit, ...light]}
          taps={taps}
          onTap={onTap}
        />
      </ScrollView>
    </Box>
  );
}

/** Where the word is that is said of this side, or null while it is quiet. */
function useSaid(text: string, language: Language): Range | null {
  const at = useNarrationPart(({ sample, sampleLine, sampleWord }) =>
    sample === `${language}.0` ? `${sampleLine} ${sampleWord}` : '',
  );
  const lines = useMemo(() => linesIn(text, language, language), [text, language]);
  if (!at) return null;
  const [line, word] = at.split(' ').map(Number);
  const said = lines[line]?.words[word];
  const start = lines[line] ? startOf(lines[line]) : 0;
  return said ? { from: start + said.from, to: start + said.to } : { from: 0, to: 0 };
}

export function TranslationView({
  found,
  tapped,
  onTap,
  onHear,
  page,
}: {
  found: Translation;
  /** The word that is lit on both sides. */
  tapped: Tapped | null;
  onTap: (tap: Tap) => void;
  onHear: Hear;
  /** It scrolls to both texts when one is said. */
  page: RefObject<ScrollViewInstance | null>;
}) {
  const theme = useTheme();
  const { phrases: colors } = theme;
  const { deck } = useDeck();
  const lined = found.words.filter(({ card }) => card);
  const insets = useSafeAreaInsets();
  const { textSize, bothSteps } = useDesk();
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
            height={heights[0]}
            width={width}
            onHear={onHear}
            tapped={tapped}
            onTap={onTap}
          />
        </View>
        <View style={isBeside && styles.grow}>
          <Side
            found={found}
            language="en"
            size={size}
            height={heights[1]}
            width={width}
            onHear={onHear}
            tapped={tapped}
            onTap={onTap}
          />
        </View>
      </View>
      <Box title="Word by word">
        <View style={styles.row}>
          {found.words.map((word) => (
            <Pressable
              key={word.from}
              accessibilityRole="button"
              accessibilityLabel={`${word.word}, ${word.short}`}
              accessibilityHint="Lights it in both languages. Again opens its meanings"
              onPress={() => onTap({ from: word.from, to: word.to, side: 'fr', word })}
              style={[
                styles.word,
                { borderColor: word === tapped?.tap.word ? theme.mainLine : 'transparent' },
              ]}>
              <Words
                color={word.phrase >= 0 ? colors[word.phrase % colors.length] : theme.text}
                style={word.card && styles.lined}>
                {word.word}
              </Words>
              <Words kind="small" color={theme.muted}>
                {word.short}
              </Words>
            </Pressable>
          ))}
        </View>
        <Words kind="small" color={theme.muted} style={styles.hint}>
          {lined.length > 0 && deck ? `${howToTap} Underlined words are in ${deck.file.name}.` : howToTap}
        </Words>
      </Box>
    </>
  );
}

const styles = StyleSheet.create({
  keys: { flexDirection: 'row', gap: gap.sm },
  lined: { textDecorationLine: 'underline' },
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
