/** The pages of a PDF or a photo, with the light on the page itself. Also where its columns are picked. */

import { memo, useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Image,
  type GestureResponderEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { lightOf, touched, type PageLine, type Spot } from '@/domain/pages';
import { pictureOf } from '@/files/pictures';
import { jumpTo, narrator, pickArea, select, unselect, type OpenPage } from '@/state/desk';

import { BackKeys } from './back-keys';
import { Bubbles } from './bubbles';
import { Words } from './parts';
import { useDesk, useNarrationPart } from './use-desk';
import { useExtras } from './use-store';

const edge = 8;
const tagSize = 22;
const none: string[] = [];

export function PagesView({ zoom, isTurned }: { zoom: number; isTurned: boolean }) {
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
  const line = useNarrationPart((now) => now.line);
  const spots = (lines as PageLine[])[line]?.spots;
  const light = useMemo(() => lightOf(spots ?? []), [spots]);
  const list = useRef<FlatList<OpenPage>>(null);
  const [isFollowing, setFollowing] = useState(true);
  const width = Math.max(0, (size.width - edge * 2) * zoom);
  const heights = pages.map(({ page }) => (page.height / page.width) * width + 12);
  const [first] = light;

  const goTo = (isAnimated: boolean) => {
    if (!first || !size.height) return;
    const top = heights.slice(0, first.page).reduce((sum, height) => sum + height, 0);
    const at = top + (first.y / pages[first.page].page.width) * width;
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
        <ScrollView horizontal scrollEnabled={zoom > 1} contentContainerStyle={{ width: width + edge * 2 }}>
          <FlatList
            ref={list}
            data={pages}
            extraData={[light, isTurned, others, french, selected]}
            keyExtractor={(_, number) => String(number)}
            getItemLayout={(_, index) => ({
              index,
              length: heights[index],
              offset: heights.slice(0, index).reduce((sum, height) => sum + height, 0),
            })}
            initialNumToRender={2}
            windowSize={3}
            style={{ height: size.height }}
            onScrollBeginDrag={() => setFollowing(false)}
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
                  narrator.seek(found.line);
                  select({ line: found.line, from: 0, to: text.length, text });
                }}
                light={light.some(({ page }) => page === index) ? light : null}
                onTouch={(x, y) => {
                  const found = touched(lines as PageLine[], index, x, y);
                  if (!found) return;
                  setFollowing(true);
                  jumpTo(found.line, found.word);
                }}
              />
            )}
          />
        </ScrollView>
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
  function OnePage({ open, number, width, light, onTouch, onHold, bubbles }: OnePageProps) {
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
          <Image source={{ uri: pictureOf(page.image) }} style={styles.picture} />
        ) : (
          <Words color="#26221c" style={styles.missing}>{`Page ${number + 1} didn’t open.`}</Words>
        )}
        <View style={[StyleSheet.absoluteFill, styles.untouched]}>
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
export function PickView({ number }: { number: number }) {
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
          <Image source={{ uri: pictureOf(page.image) }} style={styles.picture} />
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
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  hold: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  page: { backgroundColor: '#ffffff', marginHorizontal: edge, marginBottom: 12 },
  picture: { width: '100%', height: '100%' },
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
