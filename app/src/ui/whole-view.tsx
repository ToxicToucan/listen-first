/** A whole text in French and in English. Both go along with the voice, whichever of them is said. */

import { router } from 'expo-router';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { shareKnown } from '@/domain/known';
import { lineOn, litOn } from '@/domain/both';
import type { Language } from '@/domain/language';
import { tapLight, tapsOn, type Tapped } from '@/domain/taps';
import type { Line } from '@/domain/text';
import { openLiteral, textSizes, translateShows } from '@/state/desk';
import { askFor, forget } from '@/state/translating';
import { getReady, lineNow, saidNow, stopSaying } from '@/state/whole';

import { useListPart } from './list-part';
import { Key, Words } from './parts';
import { gap, useTheme } from './theme';
import { useRows } from './rows';
import {
  Colored,
  LiteralWords,
  UnderKey,
  UsedBox,
  wideEnough,
  type BoxName,
  type Held,
  type Using,
} from './translation-view';
import { useDesk, useNarrationPart } from './use-desk';
import { usePageWords } from './page-words';
import { useExtras, useTranslation } from './use-store';

/** Smaller than this nobody can read it. */
const smallest = 9;
/** The edge beside the line the voice is at, and the room after it. */
const edge = 3 + gap.sm;
/** The bar of a box, and with it three lines that have the other language under them. */
const barOfBox = 56;
const leastOfSide = barOfBox + 140;
/** So much of the screen Literal takes at most, where nothing else scrolls. */
const shareOfLiteral = 0.24;

type Tapping = {
  tapped: Tapped | null;
  onTap: (tapped: Tapped, box?: BoxName) => void;
  held: Held | null;
  onHold: (tapped: Tapped) => void;
  onReach: (range: { from: number; to: number } | null) => void;
};
type WholeProps = Tapping &
  Using & {
    onHear: (language: Language) => void;
    /** Goes up each time a key or the line in the bar moves the place, so the text comes along again. */
    jumps: number;
  };

export function WholeView(rest: WholeProps) {
  const { lines, textSize, bothSteps } = useDesk();
  const { isLiteralOpen } = useDesk();
  const screen = useWindowDimensions().height;
  const [{ width, height }, setRoom] = useState({ width: 0, height: 0 });
  const at = useNarrationPart(lineNow);
  useEffect(() => {
    getReady(at);
    translateShows(at);
  }, [at, lines]);
  // Nothing is left talking in the other language when this goes away.
  useEffect(
    () => () => {
      if (saidNow()?.language !== lines[lineNow()]?.language) stopSaying();
    },
    [lines],
  );
  const size = Math.max(smallest, textSizes[textSize] + bothSteps * 2);
  const isBeside = width >= wideEnough;
  const withLiteral = (height - barOfBox - screen * shareOfLiteral) / 2 - gap.md;
  // On a closed iPhone Duo three boxes don't fit. Then the page scrolls, and the bar of Literal looks out below.
  const isPaged = isLiteralOpen && !isBeside && withLiteral < leastOfSide;
  const tall = isPaged
    ? { height: Math.max(leastOfSide - 20, (height - barOfBox) / 2 - gap.md) }
    : styles.fill;
  const side = { ...rest, lines, at, size, isPaged };
  return (
    <ScrollView
      style={styles.fill}
      scrollEnabled={isPaged}
      onLayout={({ nativeEvent: { layout } }) => setRoom({ width: layout.width, height: layout.height })}
      contentContainerStyle={[styles.both, !isPaged && { height }]}>
      {height > 0 && (
        // React Native warns about lists in something that scrolls. These have a height of their own.
        <>
          <View style={[styles.both, !isPaged && styles.fill, isBeside && styles.beside]}>
            <View style={tall}>
              <Side {...side} language="fr" />
            </View>
            <View style={tall}>
              <Side {...side} language="en" />
            </View>
          </View>
          <Literal {...side} />
        </>
      )}
    </ScrollView>
  );
}

/** The sentence that was tapped, or else the one the voice is at, word for word. */
function Literal({
  lines,
  at,
  tapped,
  onTap,
  onHold,
  used,
  onUse,
  isPaged,
}: WholeProps & { lines: Line[]; at: number; isPaged: boolean }) {
  const theme = useTheme();
  const { isLiteralOpen } = useDesk();
  const number = tapped?.line ?? at;
  const line: Line | undefined = lines[number];
  const found = useTranslation(line?.text ?? '', line?.language ?? 'fr');
  const most = useWindowDimensions().height * shareOfLiteral;
  return (
    <UsedBox
      name="literal"
      used={used}
      onUse={onUse}
      title="Literal"
      right={
        <>
          {isLiteralOpen && <UnderKey box="literal" />}
          <Key
            icon={isLiteralOpen ? 'less' : 'more'}
            says={isLiteralOpen ? 'Close this box' : 'Open this box'}
            feel="pick"
            onPress={() => openLiteral(!isLiteralOpen)}
          />
        </>
      }>
      {isLiteralOpen && (
        <ScrollView
          key={number}
          scrollEnabled={!isPaged}
          style={!isPaged && { maxHeight: most }}
          onScrollBeginDrag={() => onUse('literal')}>
          {found ? (
            <LiteralWords
              found={found}
              tapped={tapped}
              onTap={(tap) => onTap({ found, tap, line: number }, 'literal')}
              onHold={(tap) => onHold({ found, tap, line: number })}
            />
          ) : (
            <Words color={theme.muted} style={styles.words}>
              {found === null ? 'This one couldn’t be translated.' : '…'}
            </Words>
          )}
        </ScrollView>
      )}
    </UsedBox>
  );
}

type SideProps = WholeProps & {
  language: Language;
  lines: Line[];
  at: number;
  size: number;
  /** The page scrolls, so a box only does while it is in use. */
  isPaged: boolean;
};

function Side({ language, lines, at, size, onHear, jumps, used, onUse, isPaged, ...tapping }: SideProps) {
  const { tapped, held } = tapping;
  const isFrench = language === 'fr';
  const name = isFrench ? 'French' : 'English';
  const { known: hasMarks } = useExtras();
  const isSaid = useNarrationPart(() => saidNow()?.language === language);
  const line: Line | undefined = lines[at];
  const found = useTranslation(line?.text ?? '', line?.language ?? 'fr');
  const text = (line && lineOn(language, line, found)?.text) ?? '';

  const list = useRef<FlatList<Line>>(null);
  const [room, setRoom] = useState({ width: 300, height: 0 });
  const inside = room.width - 2 * gap.md - edge;
  const { under } = useDesk();
  const rows = useRows(text, found, language, inside, size, under[language]);
  /** The row that is lit, so a long sentence moves along too. */
  const row = useNarrationPart(() => {
    const said = saidNow();
    const from = said && line ? litOn(language, said.language, said.word, line, found)[0]?.from : undefined;
    return from === undefined ? -1 : rows.at(from);
  });
  // A word that became nothing on this side leaves it where it is.
  const [last, setLast] = useState({ at, row: 0 });
  if (last.at !== at || (row >= 0 && row !== last.row)) setLast({ at, row: Math.max(0, row) });

  // It stays in the middle, until a finger scrolls. The next tap that moves the voice brings it back.
  const [isFollowing, setFollowing] = useState(true);
  const isQuiet = useNarrationPart(() => saidNow() === null);
  const [wasQuiet, setWasQuiet] = useState(isQuiet);
  if (isQuiet !== wasQuiet) {
    setWasQuiet(isQuiet);
    setFollowing(true);
  }
  const [lastJump, setLastJump] = useState(jumps);
  if (jumps !== lastJump) {
    setLastJump(jumps);
    setFollowing(true);
  }
  const { start, number, addAbove, keepsPlace } = useListPart(at, isFollowing);
  const shown = useMemo(() => (start > 0 ? lines.slice(start) : lines), [lines, start]);
  const goTo = (isAnimated: boolean) => {
    if (at >= lines.length || at < start || room.height === 0) return;
    const middle = (last.row + 0.5) * rows.tall;
    list.current?.scrollToIndex({
      index: at - start,
      animated: isAnimated,
      viewOffset: room.height / 2 - middle,
    });
  };
  const go = useRef(goTo);
  useEffect(() => {
    go.current = goTo;
  });
  const latest = useRef(number);
  useEffect(() => {
    if (isFollowing) go.current(latest.current === number);
    latest.current = number;
  }, [at, last.row, isFollowing, rows.tall, room.height, start, number]);

  // What belongs to a word that was tapped on the other side comes into view.
  const seen = useRef(new Set<string>());
  const [onSeen] = useState(() => ({ viewableItems }: { viewableItems: { item: Line }[] }) => {
    seen.current = new Set(viewableItems.map(({ item }) => item.id));
  });
  const shownTap = useRef<Tapped | null>(null);
  useEffect(() => {
    const to = tapped?.line;
    if (!tapped || to === undefined || tapped.tap.side === language || shownTap.current === tapped) return;
    if (to < start) return addAbove();
    shownTap.current = tapped;
    if (!lines[to] || seen.current.has(lines[to].id)) return;
    setFollowing(false);
    list.current?.scrollToIndex({ index: to - start, animated: true, viewPosition: 0.5 });
  }, [tapped, language, lines, start, addAbove]);

  return (
    <View style={styles.fill}>
      <UsedBox
        name={language}
        used={used}
        onUse={onUse}
        style={styles.fill}
        title={name}
        isFull
        right={
          <>
            {isFrench && hasMarks && <ShareKey isSmall={room.width < 420} />}
            <UnderKey box={language} />
            <Key
              icon={isSaid ? 'pause' : 'speaker'}
              says={isSaid ? 'Stop' : `Hear the ${name} from here`}
              onPress={() => (isSaid ? stopSaying() : onHear(language))}
            />
          </>
        }>
        <FlatList
          key={number}
          ref={list}
          data={shown}
          nestedScrollEnabled
          scrollEnabled={!isPaged || used === language}
          maintainVisibleContentPosition={keepsPlace}
          onStartReached={() => !isFollowing && addAbove()}
          extraData={[tapped, held, inside, under]}
          onViewableItemsChanged={onSeen}
          viewabilityConfig={wellSeen}
          keyExtractor={({ id }) => id}
          initialNumToRender={8}
          windowSize={5}
          onLayout={({ nativeEvent: { layout } }) => setRoom({ width: layout.width, height: layout.height })}
          // Translations that arrive above it push it away.
          onContentSizeChange={() => isFollowing && go.current(false)}
          onScrollBeginDrag={({ nativeEvent }) => {
            // Where nothing else scrolls, a finger that moves a box takes it.
            onUse(language);
            setFollowing(false);
            if (nativeEvent.contentOffset.y < room.height * 2) addAbove();
          }}
          onScrollToIndexFailed={({ index, averageItemLength }) => {
            list.current?.scrollToOffset({ offset: index * averageItemLength, animated: false });
            setTimeout(() => go.current(false), 60);
          }}
          contentContainerStyle={styles.words}
          renderItem={({ item, index: place }) => {
            const index = place + start;
            return (
              <Row
                language={language}
                line={item}
                number={index}
                isHere={index === at}
                isLast={lines[index + 1]?.para !== item.para}
                size={size}
                width={inside}
                hasUnder={under[language]}
                {...tapping}
                tapped={tapped?.line === index ? tapped : null}
                held={held?.line === index && held.side === language ? held : null}
              />
            );
          }}
        />
      </UsedBox>
    </View>
  );
}

/** How much of the page is known. A tap shows its words. */
function ShareKey({ isSmall }: { isSmall: boolean }) {
  const { found } = usePageWords();
  if (!found || found.all === 0) return null;
  const share = shareKnown(found);
  return (
    <Key
      label={isSmall ? `${share}%` : `${share}% known`}
      says={`You know ${share}% of this page. Shows its words`}
      onPress={() => router.push('/known')}
    />
  );
}

type RowProps = Tapping & {
  language: Language;
  line: Line;
  number: number;
  isHere: boolean;
  /** The last of its paragraph. */
  isLast: boolean;
  size: number;
  /** The room for its letters. */
  width: number;
  /** The other language stands under the words. */
  hasUnder: boolean;
};

const Row = memo(function Row(props: RowProps) {
  const { language, line, number, isHere, isLast, size, width, hasUnder, ...tapping } = props;
  const { tapped, onTap, held, onHold, onReach } = tapping;
  const theme = useTheme();
  const found = useTranslation(line.text, line.language);
  const isOver = found !== undefined;
  useEffect(() => {
    if (isOver) return;
    askFor(line.text, { language: line.language, isSoon: false });
    return () => forget(line.text);
  }, [line, isOver]);
  const lit = useNarrationPart(() => {
    const said = saidNow();
    if (said?.line !== number) return '';
    return litOn(language, said.language, said.word, line, found)
      .map(({ from, to }) => `${from} ${to}`)
      .join();
  });
  const own = lineOn(language, line, found);
  const isFrench = language === 'fr';
  const taps = useMemo(() => (found ? tapsOn(found, language) : []), [found, language]);
  const rows = useRows(own?.text ?? '', found, language, width, size, hasUnder && !held);
  const color = line.isSkipped ? theme.muted : theme.text;
  return (
    <View
      style={[styles.line, { borderColor: isHere ? theme.accent : 'transparent' }, isLast && styles.last]}>
      {own ? (
        <Colored
          text={own.text}
          pieces={(isFrench ? found?.frenchPieces : found?.englishPieces) ?? []}
          colors={theme.phrases}
          color={color}
          size={size}
          rows={rows}
          lined={isFrench ? found?.words.filter(({ isLined }) => isLined) : undefined}
          lit={[
            ...(lit === '' ? [] : lit.split(',').map(rangeIn)),
            ...(tapped ? tapLight(tapped, language) : []),
          ]}
          taps={taps}
          onTap={(tap) => found && onTap({ found, tap, line: number })}
          held={held}
          onHold={(tap) => found && onHold({ found, tap, line: number })}
          onReach={onReach}
        />
      ) : (
        <Words color={theme.muted}>{found === null ? 'This one couldn’t be translated.' : '…'}</Words>
      )}
    </View>
  );
});
/** More than half of a line has to show. */
const wellSeen = { itemVisiblePercentThreshold: 60 };
const rangeIn = (text: string) => {
  const [from, to] = text.split(' ').map(Number);
  return { from, to };
};

const styles = StyleSheet.create({
  both: { gap: gap.md },
  beside: { flexDirection: 'row', gap: gap.lg },
  fill: { flex: 1 },
  words: { padding: gap.md },
  line: { borderLeftWidth: 3, paddingLeft: gap.sm, marginBottom: 4 },
  last: { marginBottom: gap.lg },
});
