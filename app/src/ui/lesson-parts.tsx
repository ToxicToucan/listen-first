/** What a lesson of the French course is drawn with. The word that is said is lit, in either language. */

import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { joined, type Part, type Said } from '@/domain/course/build';
import { plainSpelling } from '@/domain/sound';
import { noteNames, segmentsOf, spokenAt, type Side, type Spoken } from '@/domain/course/spoken';
import { buzz } from '@/state/buzz';

import { Bar, barKeys } from './dock';
import { SpeedChoice } from './listening';
import { Icon, Key, Words } from './parts';
import { Aside, Say } from './say';
import { Signs } from './signs';
import { gap, useTheme } from './theme';
import { useNarrationPart } from './use-desk';

/** The name of what the narrator says while it is a lesson. */
export const courseSample = 'course';

type Light = { side: Side; row: number; from: number; to: number } | null;
/** More words than a line can have, so both numbers fit in one. */
const many = 1000;
/** What is lit in this part right now. A part is only drawn again when that changes. */
function useLight(spoken: Spoken[], index: number): Light {
  const now = useNarrationPart(({ sample, sampleLine, sampleWord }) =>
    sample === courseSample && spoken[sampleLine]?.part === index ? sampleLine * many + sampleWord : -1,
  );
  if (now < 0) return null;
  const { line, side, row, start } = spoken[Math.floor(now / many)];
  const word = line.words[now % many];
  return side && word ? { side, row, from: start + word.from, to: start + word.to } : null;
}

type PartProps = {
  part: Part;
  index: number;
  spoken: Spoken[];
  /** Says one thing, by its number in `spoken`. */
  onSay: (at: number) => void;
  /** Goes on reading from there. Only while the lesson is read. */
  onMove?: (at: number) => void;
};

export function LessonPart({ part, index, spoken, onSay, onMove }: PartProps) {
  const theme = useTheme();
  const light = useLight(spoken, index);
  const say = (side: Side, row = 0, start?: number) => onSay(spokenAt(spoken, index, side, row, start));
  if (part.kind === 'said') {
    return part.isApart ? (
      <Apart said={part} light={light} onSay={() => say('french')} />
    ) : (
      <Say
        french={joined(part.pieces.map(({ fr }) => fr))}
        literal={joined(part.pieces.map(({ en }) => en))}
        english={part.english}
        light={
          light && light.side !== 'text' && light.side !== 'literal' ? { ...light, side: light.side } : null
        }
        onHear={() => say('french')}
      />
    );
  }
  if (part.kind === 'story') {
    return (
      <View style={[styles.story, { borderColor: theme.line, backgroundColor: theme.surface }]}>
        <Words style={styles.storyText}>
          {part.lines.map((french, row) => {
            const lit = light?.row === row ? light : null;
            return (
              <Words
                key={row}
                color={theme.heading}
                style={styles.storyText}
                accessibilityRole="button"
                suppressHighlighting
                onPress={() => {
                  buzz('tap');
                  say('french', row);
                }}>
                {lit ? french.slice(0, lit.from) : french}
                {lit && (
                  <Words color={theme.onWord} style={[styles.storyText, { backgroundColor: theme.word }]}>
                    {french.slice(lit.from, lit.to)}
                  </Words>
                )}
                {lit && french.slice(lit.to)}{' '}
              </Words>
            );
          })}
        </Words>
      </View>
    );
  }
  if (part.kind === 'words') {
    return (
      <View>
        {part.rows.map(({ fr, en, note, signs }, row) => (
          <WordLine
            key={row}
            french={fr}
            english={en}
            note={note}
            signs={signs}
            lit={light?.row === row ? light.side : null}
            onPress={() => say('french', row)}
          />
        ))}
      </View>
    );
  }
  const text = (
    <Mixed text={part.text} light={light} spoken={spoken} index={index} onSay={onSay} onMove={onMove} />
  );
  return part.kind === 'text' ? text : <Aside name={noteNames[part.kind]}>{text}</Aside>;
}

/** English with French in it. A tap on the French says it. */
function Mixed({
  text,
  light,
  spoken,
  index,
  onSay,
  onMove,
}: { text: string; light: Light } & Pick<PartProps, 'spoken' | 'index' | 'onSay' | 'onMove'>) {
  const theme = useTheme();
  const cuts = light ? [light.from, light.to] : [];
  return (
    <Words>
      {segmentsOf(text).map(({ text: own, language, start, isSigns }) => {
        if (isSigns) return <Signs key={start}>{own}</Signs>;
        const isFrench = language === 'fr';
        const inside = cuts.filter((cut) => cut > start && cut < start + own.length);
        const edges = [start, ...inside, start + own.length];
        const lineHere = () =>
          spoken.findIndex((one) => one.part === index && one.side === 'text' && one.start >= start);
        return (
          <Words
            key={start}
            color={isFrench ? theme.heading : undefined}
            style={isFrench && [styles.french, { textDecorationColor: theme.muted }]}
            accessibilityRole={isFrench ? 'button' : undefined}
            suppressHighlighting
            onPress={
              (isFrench || onMove) &&
              (() => {
                buzz('tap');
                if (isFrench) onSay(lineHere());
                else onMove?.(Math.max(0, lineHere()));
              })
            }>
            {edges.slice(0, -1).map((from, at) => {
              const isLit = !!light && from >= light.from && from < light.to;
              return (
                <Words
                  key={from}
                  color={isLit ? theme.onWord : isFrench ? theme.heading : undefined}
                  style={isLit && { backgroundColor: theme.word }}>
                  {own.slice(from - start, edges[at + 1] - start)}
                </Words>
              );
            })}
          </Words>
        );
      })}
    </Words>
  );
}

/** A sentence piece under piece, each with its own color in both languages. */
function Apart({ said, light, onSay }: { said: Said; light: Light; onSay: () => void }) {
  const theme = useTheme();
  const french = said.pieces.map(({ fr }) => fr);
  const literal = said.pieces.map(({ en }) => en);
  /** The letter where a piece starts in the whole sentence. */
  const startIn = (all: string[], at: number) => joined(all.slice(0, at + 1)).length - all[at].length;
  const isLit = (at: number) => {
    if (light?.side !== 'french' && light?.side !== 'literal') return false;
    const all = light.side === 'french' ? french : literal;
    const from = startIn(all, at);
    return light.from < from + all[at].length && light.to > from;
  };
  return (
    <View style={[styles.apart, { borderColor: theme.line, backgroundColor: theme.surface }]}>
      <View style={styles.grow}>
        <View style={styles.pieces} accessible accessibilityLabel={`${joined(french)} ${joined(literal)}`}>
          {said.pieces.map(({ fr, en }, at) => {
            const color = theme.phrases[at % theme.phrases.length];
            return (
              <View key={at} style={[styles.piece, isLit(at) && { backgroundColor: theme.phraseLit }]}>
                <Words color={color} style={styles.large}>
                  {fr}
                </Words>
                <Words kind="small" color={color}>
                  {en}
                </Words>
              </View>
            );
          })}
        </View>
        <Words style={styles.meaning}>{said.english}</Words>
      </View>
      <Key icon="speaker" says={`Hear ${joined(french)}`} onPress={onSay} />
    </View>
  );
}

type WordLineProps = {
  french: string;
  english: string;
  note?: string;
  signs: string | null;
  lit: Side | null;
  onPress: () => void;
};
/** A word with its English and its sound, both ways. A tap says it. */
export function WordLine({ french, english, note, signs, lit, onPress }: WordLineProps) {
  const theme = useTheme();
  const look = (side: Side) => lit === side && { backgroundColor: theme.word, color: theme.onWord };
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Hear ${french}, ${english}`}
      onPress={() => {
        buzz('tap');
        onPress();
      }}
      style={({ pressed }) => [
        styles.word,
        { borderColor: theme.line },
        pressed && { backgroundColor: theme.header },
      ]}>
      <View style={styles.grow}>
        <Words color={theme.heading} style={[styles.fit, look('french')]}>
          {french}
        </Words>
        {signs && <Signs>{`/${signs}/`}</Signs>}
      </View>
      <View style={styles.more}>
        <Words style={[styles.fit, look('english')]}>{english}</Words>
        {signs && <Signs color={theme.muted}>{plainSpelling(signs)}</Signs>}
        {note && (
          <Words kind="small" color={theme.muted}>
            {segmentsOf(note).map(({ text, start, isSigns }) =>
              isSigns ? <Signs key={start}>{text}</Signs> : text,
            )}
          </Words>
        )}
      </View>
      <Icon name="speaker" color={theme.muted} size={0.8} />
    </Pressable>
  );
}

type LessonBarProps = {
  said: string;
  /** What Play does. */
  says?: string;
  isPlaying: boolean;
  onPlay: () => void;
  onPause: () => void;
  /** Missing at the start and at the end. */
  onBack?: () => void;
  onForward?: () => void;
};
/** The bar that reads the whole lesson, with the keys in the same places as on every other page. */
export function LessonBar({
  said,
  says = 'Hear the lesson',
  isPlaying,
  onPlay,
  onPause,
  onBack,
  onForward,
}: LessonBarProps) {
  const insets = useSafeAreaInsets();
  const speed = useNarrationPart((now) => now.speed);
  const [isOpen, setOpen] = useState(false);
  return (
    <Bar insets={insets} said={said} sheet={<SpeedChoice />} isOpen={isOpen} onClose={() => setOpen(false)}>
      <Key
        icon="rewind"
        says="One step back"
        isDisabled={!onBack}
        onPress={() => onBack?.()}
        style={barKeys.key}
      />
      <Key
        icon={isPlaying ? 'pause' : 'play'}
        says={isPlaying ? 'Pause' : says}
        isMain
        onPress={isPlaying ? onPause : onPlay}
        style={barKeys.play}
      />
      <Key
        icon="skip"
        says="One step on"
        isDisabled={!onForward}
        onPress={() => onForward?.()}
        style={barKeys.key}
      />
      <Key
        label={`${speed}×`}
        says={`Speed ${speed}`}
        isOn={isOpen}
        onPress={() => setOpen(!isOpen)}
        style={barKeys.speed}
      />
    </Bar>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  story: { borderWidth: 1, padding: gap.md },
  storyText: { fontSize: 18, lineHeight: 28 },
  french: { textDecorationLine: 'underline', textDecorationStyle: 'dotted' },
  apart: { flexDirection: 'row', alignItems: 'center', gap: gap.sm },
  pieces: { flexDirection: 'row', flexWrap: 'wrap', columnGap: gap.sm, rowGap: gap.sm },
  piece: { paddingHorizontal: 2 },
  large: { fontSize: 20, lineHeight: 28 },
  meaning: { marginTop: gap.sm },
  word: {
    minHeight: 46,
    paddingVertical: 7,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: gap.md,
  },
  more: { flex: 1.3 },
  fit: { alignSelf: 'flex-start' },
});
