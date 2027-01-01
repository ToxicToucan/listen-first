/** A whole text in French and in English. Both go along with the voice, whichever of them is said. */

import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import { lineOn, litOn } from '@/domain/both';
import type { Language } from '@/domain/language';
import type { Line } from '@/domain/text';
import { lettersIn, rowOf, rowStarts, type Meaning, type Translation } from '@/domain/translation';
import { textSizes, translateShows } from '@/state/desk';
import { askFor, forget } from '@/state/translating';
import { getReady, lineNow, saidNow, sayFrom, stopSaying } from '@/state/whole';

import { useListPart } from './list-part';
import { Box, Key, Words } from './parts';
import { gap, useTheme } from './theme';
import { Colored, wideEnough } from './translation-view';
import { useDesk, useNarrationPart } from './use-desk';
import { useTranslation } from './use-store';

/** Smaller than this nobody can read it. */
const smallest = 9;
/** The edge beside the line the voice is at, and the room after it. */
const edge = 3 + gap.sm;

type Pick = (found: Translation, word: Meaning, line: number) => void;

export function WholeView({ onPick }: { onPick: Pick }) {
  const { lines, textSize, bothSteps } = useDesk();
  const [width, setWidth] = useState(0);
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
  return (
    <View
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
      style={[styles.both, width >= wideEnough && styles.beside]}>
      <Side language="fr" lines={lines} at={at} size={size} onPick={onPick} />
      <Side language="en" lines={lines} at={at} size={size} onPick={onPick} />
    </View>
  );
}

type SideProps = { language: Language; lines: Line[]; at: number; size: number; onPick: Pick };

function Side({ language, lines, at, size, onPick }: SideProps) {
  const isFrench = language === 'fr';
  const name = isFrench ? 'French' : 'English';
  const isSaid = useNarrationPart(() => saidNow()?.language === language);
  const line: Line | undefined = lines[at];
  const found = useTranslation(line?.text ?? '', line?.language ?? 'fr');
  const text = (line && lineOn(language, line, found)?.text) ?? '';

  const list = useRef<FlatList<Line>>(null);
  const [room, setRoom] = useState({ width: 300, height: 0 });
  const inside = room.width - 2 * gap.md - edge;
  const starts = useMemo(() => rowStarts(text, lettersIn(inside, size)), [text, inside, size]);
  /** The row that is lit, so a long sentence moves along too. */
  const row = useNarrationPart(() => {
    const said = saidNow();
    const from = said && line ? litOn(language, said.language, said.word, line, found)[0]?.from : undefined;
    return from === undefined ? -1 : starts.findLastIndex((start) => start <= from);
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
  const { start, number, addAbove, keepsPlace } = useListPart(at, isFollowing);
  const shown = useMemo(() => (start > 0 ? lines.slice(start) : lines), [lines, start]);
  const goTo = (isAnimated: boolean) => {
    if (at >= lines.length || at < start || room.height === 0) return;
    const middle = (last.row + 0.5) * rowOf(size);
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
  }, [at, last.row, isFollowing, size, room.height, start, number]);

  return (
    <View style={styles.fill}>
      <Box
        title={name}
        isMain={isFrench}
        isFull
        right={
          <Key
            icon={isSaid ? 'pause' : 'speaker'}
            says={isSaid ? 'Stop' : `Hear the ${name} from here`}
            onPress={() => (isSaid ? stopSaying() : sayFrom(at, language))}
          />
        }>
        <FlatList
          key={number}
          ref={list}
          data={shown}
          maintainVisibleContentPosition={keepsPlace}
          onStartReached={() => !isFollowing && addAbove()}
          extraData={`${at} ${start}`}
          keyExtractor={({ id }) => id}
          initialNumToRender={8}
          windowSize={5}
          onLayout={({ nativeEvent: { layout } }) => setRoom({ width: layout.width, height: layout.height })}
          // Translations that arrive above it push it away.
          onContentSizeChange={() => isFollowing && go.current(false)}
          onScrollBeginDrag={({ nativeEvent }) => {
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
                onPick={onPick}
              />
            );
          }}
        />
      </Box>
    </View>
  );
}

type RowProps = {
  language: Language;
  line: Line;
  number: number;
  isHere: boolean;
  /** The last of its paragraph. */
  isLast: boolean;
  size: number;
  onPick: Pick;
};

const Row = memo(function Row({ language, line, number, isHere, isLast, size, onPick }: RowProps) {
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
          lined={isFrench ? found?.words.filter(({ card }) => card) : undefined}
          lit={lit === '' ? [] : lit.split(',').map(rangeIn)}
          words={isFrench ? (found?.words ?? []) : []}
          onWord={(word) => found && onPick(found, word, number)}
          // The French words open their meanings, and that has a key to read from there.
          onPress={isFrench ? undefined : () => sayFrom(number, saidNow()?.language ?? 'en')}
        />
      ) : (
        <Words color={theme.muted}>{found === null ? 'This one couldn’t be translated.' : '…'}</Words>
      )}
    </View>
  );
});
const rangeIn = (text: string) => {
  const [from, to] = text.split(' ').map(Number);
  return { from, to };
};

const styles = StyleSheet.create({
  both: { flex: 1, gap: gap.md },
  beside: { flexDirection: 'row', gap: gap.lg },
  fill: { flex: 1 },
  words: { padding: gap.md },
  line: { borderLeftWidth: 3, paddingLeft: gap.sm, marginBottom: 4 },
  last: { marginBottom: gap.lg },
});
