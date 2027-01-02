/** The pages of a PDF or a photo, with the light on the page itself. Also where its columns are picked. */

import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, type GestureResponderEvent, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { GestureDetector, usePinchGesture } from 'react-native-gesture-handler';

import { lightOf, touched, type Box, type PageLine, type Spot } from '@/domain/pages';
import {
  jumpTo,
  narrator,
  pickArea,
  select,
  unselect,
  type OpenPage,
  askToRead,
  drawBox,
  setNever,
  tell,
} from '@/state/desk';
import { placed } from '@/state/marks';
import { buzz } from '@/state/buzz';

import { BackKeys } from './back-keys';
import { Bubbles } from './bubbles';
import { DrawBox } from './draw-box';
import { PagePicture } from './page-picture';
import { Words } from './parts';
import { useDesk, useNarrationPart } from './use-desk';
import { useExtras, useMarks } from './use-store';

const edge = 8;
const tagSize = 22;
/** As many times as wide as the screen. */
export const largest = 4;
const none: string[] = [];

type PagesProps = { zoom: number; onZoom: (zoom: number) => void; isTurned: boolean };

export function PagesView({ zoom, onZoom, isTurned }: PagesProps) {
  const { pages, lines, selected } = useDesk();
  const { french } = useExtras();
  // Bubbles that were tapped, so they are in the other language than the page. A new page setting clears them.
  const [turned, setTurned] = useState({ isTurned, others: [] as string[] });
  const others = turned.isTurned === isTurned ? turned.others : none;
  const onTurn = (id: string) =>
    setTurned({
      isTurned,
      others: others.includes(id) ? others.filter((one) => one !== id) : [...others, id],
    });
  useEffect(() => () => unselect(false), []);
  const [size, setSize] = useState({ width: 0, height: 0 });
  // By page: columns nobody picked, headers, and sentences that are never read.
  const { all } = useMarks();
  // The rows of marked lines, by page.
  const marked = useMemo(() => {
    const rows: Box[][] = pages.map(() => []);
    for (const { line } of placed(all, lines))
      for (const spot of lightOf((lines as PageLine[])[line].spots)) rows[spot.page]?.push(spot);
    return rows;
  }, [pages, lines, all]);
  const unread = useMemo(() => {
    const all: Box[][] = pages.map(({ reading }) =>
      reading.areas.filter((_, at) => !reading.order.includes(at)),
    );
    for (const { isSkipped, spots } of lines as PageLine[])
      if (isSkipped) for (const spot of lightOf(spots)) all[spot.page]?.push(spot);
    return all;
  }, [pages, lines]);
  const line = useNarrationPart((now) => now.line);
  const spots = (lines as PageLine[])[line]?.spots;
  const light = useMemo(() => lightOf(spots ?? []), [spots]);
  const list = useRef<FlatList<OpenPage>>(null);
  const [isFollowing, setFollowing] = useState(true);
  const width = Math.max(0, (size.width - edge * 2) * zoom);
  /** Where each page starts, and at the end where the last one is over. */
  const tops = useMemo(() => {
    const found = [0];
    for (const { page } of pages) found.push(found.at(-1)! + (page.height / page.width) * width + 12);
    return found;
  }, [pages, width]);
  const [first] = light;

  // Two fingers make the page larger. While they move only the picture grows, and then it is laid out again.
  const across = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const at = useRef({ x: 0, y: 0 });
  const wanted = useRef<{ x: number; y: number } | null>(null);
  const [pinch, setPinch] = useState(1);
  const gesture = usePinchGesture({
    runOnJS: true,
    onUpdate: ({ scale }) => setPinch(Math.min(largest / zoom, Math.max(1 / zoom, scale))),
    onDeactivate: ({ focalX, focalY }) => {
      // What was between the fingers stays there.
      wanted.current = {
        x: (at.current.x + focalX) * pinch - focalX,
        y: (at.current.y + focalY) * pinch - focalY,
      };
      setPinch(1);
      setFollowing(false);
      onZoom(zoom * pinch);
    },
  });
  useEffect(() => {
    const { x, y } = wanted.current ?? {};
    wanted.current = null;
    if (x === undefined || y === undefined) return;
    across.current?.scrollTo({ x: Math.max(0, x), animated: false });
    list.current?.scrollToOffset({ offset: Math.max(0, y), animated: false });
  }, [zoom]);

  const goTo = (isAnimated: boolean) => {
    if (!first || !size.height) return;
    const at = tops[first.page] + (first.y / pages[first.page].page.width) * width;
    list.current?.scrollToOffset({ offset: Math.max(0, at - size.height * 0.3), animated: isAnimated });
  };
  const go = useRef(goTo);
  useEffect(() => {
    go.current = goTo;
  });
  useEffect(() => {
    if (isFollowing) go.current(true);
  }, [light, isFollowing, width]);

  return (
    <View
      style={styles.fill}
      onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })}>
      {width > 0 && (
        <GestureDetector gesture={gesture}>
          <ScrollView
            ref={across}
            horizontal
            scrollEnabled={zoom > 1}
            scrollEventThrottle={50}
            onScroll={({ nativeEvent }) => (at.current.x = nativeEvent.contentOffset.x)}
            style={pinch !== 1 && { transform: [{ scale: pinch }] }}
            contentContainerStyle={{ width: width + edge * 2 }}>
            <FlatList
              ref={list}
              data={pages}
              extraData={[light, isTurned, others, french, selected]}
              keyExtractor={(_, number) => String(number)}
              getItemLayout={(_, index) => ({
                index,
                length: tops[index + 1] - tops[index],
                offset: tops[index],
              })}
              initialNumToRender={2}
              windowSize={3}
              style={{ height: size.height }}
              onScrollBeginDrag={() => setFollowing(false)}
              scrollEventThrottle={50}
              onScroll={({ nativeEvent }) => (at.current.y = nativeEvent.contentOffset.y)}
              renderItem={({ item, index }) => (
                <OnePage
                  open={item}
                  number={index}
                  width={width}
                  bubbles={french && item.reading.comic ? { isTurned, others, onTurn } : null}
                  onHold={(x, y) => {
                    const found = touched(lines as PageLine[], index, x, y);
                    if (!found) return;
                    // On a picture of a page the whole sentence is taken.
                    const { text } = lines[found.line];
                    buzz('hold');
                    narrator.seek(found.line);
                    select({ line: found.line, from: 0, to: text.length, text });
                  }}
                  unread={unread[index]}
                  marked={marked[index]}
                  light={light.some(({ page }) => page === index) ? light : null}
                  onTouch={(x, y) => {
                    const found = touched(lines as PageLine[], index, x, y);
                    if (!found) return askToRead(index, x, y);
                    buzz('tap');
                    const { isSkipped, text } = lines[found.line];
                    if (isSkipped) return tell('This is never read.', () => setNever(text, false), 'Read it');
                    setFollowing(true);
                    jumpTo(found.line, found.word);
                  }}
                />
              )}
            />
          </ScrollView>
        </GestureDetector>
      )}
      <BackKeys isFollowing={isFollowing} onFollow={() => setFollowing(true)} />
    </View>
  );
}

type OnePageProps = {
  open: OpenPage;
  number: number;
  width: number;
  light: Spot[] | null;
  /** What isn't read on this page. */
  unread: Box[];
  marked: Box[];
  onTouch: (x: number, y: number) => void;
  onHold: (x: number, y: number) => void;
  /** For a comic in two languages. */
  bubbles: { isTurned: boolean; others: string[]; onTurn: (bubble: string) => void } | null;
};

/** Where a finger is on the page. */
function placeIn({ nativeEvent }: GestureResponderEvent): [number, number] {
  // A browser has another name for it.
  const { offsetX, offsetY } = nativeEvent as unknown as { offsetX?: number; offsetY?: number };
  const { locationX = offsetX ?? 0, locationY = offsetY ?? 0 } = nativeEvent;
  return [locationX, locationY];
}

const OnePage = memo(
  function OnePage({ open, number, width, light, unread, marked, onTouch, onHold, bubbles }: OnePageProps) {
    const { page } = open;
    const scale = width / page.width;
    return (
      <Pressable
        accessibilityLabel={`Page ${number + 1}`}
        onPress={(event) => {
          const [x, y] = placeIn(event);
          onTouch(x / scale, y / scale);
        }}
        onLongPress={(event) => {
          const [x, y] = placeIn(event);
          onHold(x / scale, y / scale);
        }}
        style={[styles.page, { width, height: page.height * scale }]}>
        {page.image ? (
          <PagePicture image={page.image} />
        ) : (
          <Words color="#26221c" style={styles.missing}>{`Page ${number + 1} didn’t open.`}</Words>
        )}
        <View style={[StyleSheet.absoluteFill, styles.untouched]}>
          {marked.map(({ x, y, w, h }, at) => (
            <View
              key={`mark${at}`}
              style={[styles.mark, { left: x * scale, top: (y + h) * scale, width: w * scale }]}
            />
          ))}
          {unread.map((box, at) => (
            <View key={at} testID="unread" style={[styles.dim, placeOf(box, scale, 1)]} />
          ))}
          {light?.map(
            (spot, at) =>
              spot.page === number && <View key={at} style={[styles.light, placeOf(spot, scale, 2)]} />,
          )}
          {light && <LitWord page={number} scale={scale} />}
        </View>
        {bubbles && <Bubbles open={open} number={number} scale={scale} {...bubbles} />}
      </Pressable>
    );
  },
  (a, b) =>
    a.open === b.open &&
    a.width === b.width &&
    a.unread === b.unread &&
    a.marked === b.marked &&
    a.light === b.light &&
    a.onTouch === b.onTouch &&
    a.bubbles === b.bubbles,
);

const placeOf = (
  { x, y, w, h }: { x: number; y: number; w: number; h: number },
  scale: number,
  more = 0,
) => ({
  left: x * scale - more,
  top: y * scale - more,
  width: w * scale + more * 2,
  height: h * scale + more * 2,
});

function LitWord({ page, scale }: { page: number; scale: number }) {
  const { lines } = useDesk();
  const line = useNarrationPart((now) => now.line);
  const word = useNarrationPart((now) => now.word);
  const spot = (lines as PageLine[])[line]?.spots[word];
  if (!spot || spot.page !== page) return null;
  return <View testID="lit-spot" style={[styles.word, placeOf(spot, scale, 2)]} />;
}

/** One page with its columns. A tap gives a column its number, and a second tap takes it away. */
export function PickView({ number, isDrawing }: { number: number; isDrawing: boolean }) {
  const { pages } = useDesk();
  const { page, reading } = pages[number];
  const [size, setSize] = useState({ width: 0, height: 0 });
  // The whole page is in sight, or a column could be missed.
  const scale = Math.min((size.width - 40) / page.width, (size.height - 16) / page.height);
  return (
    <View
      style={styles.hold}
      onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })}>
      {scale > 0 && (
        <View style={[styles.page, { width: page.width * scale, height: page.height * scale }]}>
          <PagePicture image={page.image} />
          {reading.areas.map((area, at) => {
            const place = reading.order.indexOf(at);
            return (
              <Pressable
                key={at}
                accessibilityRole="button"
                accessibilityLabel={place < 0 ? 'Column, not read' : `Column, read as number ${place + 1}`}
                onPress={() => pickArea(at)}
                style={[styles.area, place >= 0 && styles.picked, placeOf(area, scale, 4)]}>
                {place >= 0 && (
                  // Beside the column, so it never covers the words. At the edge of the page it moves in.
                  <View style={[styles.tag, { left: Math.max(-tagSize, -4 - area.x * scale) }]}>
                    <Words kind="small" color="#ffffff">
                      {place + 1}
                    </Words>
                  </View>
                )}
              </Pressable>
            );
          })}
          {isDrawing && (
            <DrawBox
              onBox={({ x, y, w, h }) => drawBox({ x: x / scale, y: y / scale, w: w / scale, h: h / scale })}
            />
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  hold: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  page: { backgroundColor: '#ffffff', marginHorizontal: edge, marginBottom: 12 },
  /** Over what isn't read, so it can still be seen. */
  mark: { position: 'absolute', height: 2, backgroundColor: '#c0392b' },
  dim: { position: 'absolute', backgroundColor: '#ffffffb0' },
  missing: { padding: 24 },
  untouched: { pointerEvents: 'none' },
  light: { position: 'absolute', backgroundColor: '#f0d85c70' },
  word: { position: 'absolute', backgroundColor: '#f59a4a80', borderWidth: 2, borderColor: '#d9691c' },
  area: { position: 'absolute', borderWidth: 2, borderStyle: 'dashed', borderColor: '#5b6f8c' },
  picked: { borderWidth: 3, borderStyle: 'solid', borderColor: '#1f5fae', backgroundColor: '#4d8fe65c' },
  tag: {
    position: 'absolute',
    top: -3,
    width: tagSize,
    height: tagSize,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1f5fae',
  },
});
