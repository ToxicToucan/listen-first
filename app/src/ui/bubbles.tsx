/**
 * The bubbles of a comic in two languages. The picture never changes: in French there are colored lines under
 * the words, and in English a cover lies in the bubble.
 */

import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { bubbleOn, lightOf, type Area, type Page } from '@/domain/pages';
import { sizeFor } from '@/domain/translation';
import { askFor, translationIn } from '@/state/translating';
import type { OpenPage } from '@/state/desk';

import { Words } from './parts';
import { phrasesOn } from './theme';
import { Colored } from './translation-view';
import { useTranslating } from './use-store';

const paper = '#ffffff';
const ink = '#26221c';
const colors = phrasesOn(paper);
const tagSize = 24;
const rowHeight = 1.25;

type Props = {
  open: OpenPage;
  number: number;
  scale: number;
  /** The whole page is in English. */
  isTurned: boolean;
  /** Bubbles that are the other way round than the page, as "page.bubble". */
  others: string[];
  onTurn: (bubble: string) => void;
};

export function Bubbles({ open: { page, reading }, number, scale, isTurned, others, onTurn }: Props) {
  return reading.order.map((at, place) => {
    const id = `${number}.${at}`;
    return (
      <Bubble
        key={at}
        page={page}
        area={reading.areas[at]}
        place={place + 1}
        scale={scale}
        isEnglish={isTurned !== others.includes(id)}
        onTurn={() => onTurn(id)}
      />
    );
  });
}

type BubbleProps = {
  page: Page;
  area: Area;
  place: number;
  scale: number;
  isEnglish: boolean;
  onTurn: () => void;
};

function Bubble({ page, area, place, scale, isEnglish, onTurn }: BubbleProps) {
  const { text, words } = bubbleOn(page, area);
  const found = translationIn(useTranslating(), text);
  useEffect(() => askFor(text, { isSoon: false }), [text]);
  const box = {
    left: area.x * scale - 5,
    top: area.y * scale - 5,
    width: area.w * scale + 10,
    height: area.h * scale + 10,
  };
  const { english = '', englishPieces = [], frenchPieces = [] } = found ?? {};
  // English can be longer, and the edge of a bubble is empty, so its cover may be a little larger.
  const cover = { left: box.left - 6, top: box.top - 4, width: box.width + 12, height: box.height + 8 };
  const size = sizeFor(english, cover.width - 2, cover.height, rowHeight);
  return (
    <>
      {isEnglish && found ? (
        <View testID="english" style={[styles.cover, cover]}>
          <Colored
            text={english}
            pieces={englishPieces}
            colors={colors}
            color={ink}
            size={size}
            rowHeight={rowHeight}
          />
        </View>
      ) : (
        frenchPieces.flatMap(({ from, to, phrase }) =>
          lightOf(
            words
              .filter(({ at }, next) => at < to && (words[next + 1]?.at ?? Infinity) > from)
              .map(({ spot }) => spot),
          ).map(({ x, y, w, h }) => (
            <View
              key={`${from} ${x} ${y}`}
              style={[
                styles.under,
                {
                  left: x * scale,
                  top: (y + h) * scale - 1,
                  width: w * scale,
                  backgroundColor: colors[phrase % colors.length],
                },
              ]}
            />
          )),
        )
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Bubble ${place}, show it in ${isEnglish ? 'French' : 'English'}`}
        hitSlop={8}
        onPress={onTurn}
        style={[
          styles.tag,
          { left: Math.max(0, box.left - tagSize - 4), top: box.top },
          isEnglish && styles.on,
        ]}>
        <Words kind="small" color={paper}>
          {place}
        </Words>
      </Pressable>
    </>
  );
}

const styles = StyleSheet.create({
  cover: {
    position: 'absolute',
    overflow: 'hidden',
    backgroundColor: paper,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  under: { position: 'absolute', height: 3, pointerEvents: 'none' },
  tag: {
    position: 'absolute',
    width: tagSize,
    height: tagSize,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1f5fae',
  },
  on: { backgroundColor: '#a34a00' },
});
