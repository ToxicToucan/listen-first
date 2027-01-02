/** The bar that plays. It is always in the same place, and everything for listening is on it. */

import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { narrator, type Desk } from '@/state/desk';
import { packFolder } from '@/voice/on-phone/packs';
import { speakerOf } from '@/voice/on-phone/speakers';

import { useStrip } from './back';
import { Listening, sleepWords } from './listening';
import { Key, Words } from './parts';
import { Beside, Sheet } from './sheet';
import { gap, useTheme } from './theme';
import { turnVoices } from './voice-sheet';
import { useDesk, useNarration, useNarrationPart } from './use-desk';

/** The voice that is used, in a word or two. */
export function voiceName({ voice, pc, ownVoices }: Desk): string {
  if (voice.from === 'pc') return pc?.answer?.voices.find(({ id }) => id === voice.id)?.name ?? 'PC voice';
  return (ownVoices.find(({ id }) => id === voice.id) ?? speakerOf(voice.id))?.name ?? 'iPhone';
}

/** Who says a line in French. */
const frenchName = ({ french }: Desk) => {
  const speaker = speakerOf(french);
  return speaker && packFolder(speaker.from) ? speaker.name : 'iPhone';
};

const timeLeft = (seconds: number) => {
  const minutes = Math.round(seconds / 60);
  if (minutes < 1) return 'under a minute left';
  if (minutes < 60) return `${minutes} min left`;
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min left`;
};

/** The drawing on the speed key says that there is more behind it, where there is room. */
const widthForIcon = 340;

type Edges = { bottom: number; left?: number; right?: number };

/** Its color runs to the edges of the screen, and `insets` keep the keys clear of the camera and the clock. */
export function Dock({ insets }: { insets: Edges }) {
  const desk = useDesk();
  const { status, isWaiting, isStandIn, isSilent, speed } = useNarration();
  const { lines } = desk;
  const { length } = lines;
  const isRecorded = useNarrationPart(({ line }) => !!lines[line]?.heard);
  const isFrench = useNarrationPart(({ line }) => lines[line]?.language === 'fr');
  const hasTab = useStrip() !== null;
  const [isOpen, setOpen] = useState(false);
  const [width, setWidth] = useState(0);
  // Read through the narration, or the first answer would be kept.
  const share = useNarrationPart(() => Math.round((narrator.times().done / narrator.times().all) * 100));
  const left = useNarrationPart((now) => {
    const { done, all } = narrator.times();
    return sleepWords(now.sleep) ?? timeLeft((all - done) / now.speed);
  });
  const isPlaying = status === 'playing';
  const said = isSilent
    ? 'No voice can read this'
    : isStandIn
      ? 'That voice doesn’t answer, so another reads'
      : isPlaying && isWaiting
        ? 'Getting the voice…'
        : status === 'finished'
          ? 'That was all of it'
          : length > 0
            ? `${share}% · ${left} · ${isRecorded ? 'Recording' : isFrench ? frenchName(desk) : voiceName(desk)}`
            : 'Nothing to read yet';
  const isWide = width >= widthForIcon;
  return (
    <Bar
      insets={insets}
      said={said}
      sheet={<Listening />}
      isOpen={isOpen}
      onClose={() => setOpen(false)}
      onWidth={setWidth}>
      <Key
        icon="rewind"
        says={`Back ${desk.skip} seconds`}
        onPress={() => narrator.skip(-desk.skip)}
        style={barKeys.key}
      />
      <Key
        icon={isPlaying ? 'pause' : 'play'}
        says={isPlaying ? 'Pause' : 'Play'}
        isMain
        isDisabled={length === 0}
        onPress={() => (isPlaying ? narrator.pause() : narrator.play())}
        style={barKeys.play}
      />
      <Key
        icon="skip"
        says={`Forward ${desk.skip} seconds`}
        onPress={() => narrator.skip(desk.skip)}
        style={barKeys.key}
      />
      <Key
        label={`${speed}×`}
        icon={isWide ? 'clock' : undefined}
        says={`Speed ${speed}, sleep timer and more`}
        isOn={isOpen}
        onPress={() => setOpen(!isOpen)}
        style={[barKeys.speed, isWide && styles.wider]}
      />
      {/* On iPhone Duo it is in the strip with the clock. */}
      {!hasTab && <Key icon="speaker" says="Voices" onPress={turnVoices} style={barKeys.key} />}
    </Bar>
  );
}

type BarProps = {
  insets: Edges;
  /** A line over the keys. */
  said: string;
  /** Beside that line. */
  track?: ReactNode;
  /** What comes up from it. */
  sheet: ReactNode;
  isOpen: boolean;
  onClose: () => void;
  onWidth?: (width: number) => void;
  children: ReactNode;
};

/** The look of a bar that plays, for every page that has one. */
export function Bar({ insets, said, track, sheet, isOpen, onClose, onWidth, children }: BarProps) {
  const theme = useTheme();
  return (
    <>
      {isOpen && <Beside onClose={onClose} />}
      <View
        style={[
          styles.dock,
          {
            backgroundColor: theme.bar,
            borderColor: theme.mainLine,
            paddingBottom: Math.max(14, insets.bottom),
            paddingLeft: 14 + (insets.left ?? 0),
            paddingRight: 14 + (insets.right ?? 0),
          },
        ]}>
        <Sheet isOpen={isOpen} onClose={onClose}>
          <View style={{ paddingLeft: insets.left, paddingRight: insets.right }}>{sheet}</View>
        </Sheet>
        <View style={styles.top}>
          <Words
            kind="small"
            color={theme.onBarMuted}
            numberOfLines={1}
            accessibilityLiveRegion="polite"
            style={track ? styles.said : styles.all}>
            {said}
          </Words>
          {track}
        </View>
        <View
          style={styles.keys}
          onLayout={onWidth && (({ nativeEvent }) => onWidth(nativeEvent.layout.width))}>
          {children}
        </View>
      </View>
    </>
  );
}

export const barKeys = StyleSheet.create({
  key: { flexGrow: 1, flexBasis: 0, minHeight: 48, width: undefined },
  play: { flexGrow: 1.6, flexBasis: 0, minHeight: 48, width: undefined },
  speed: { flexGrow: 1.3, flexBasis: 0, paddingHorizontal: 0 },
});
const styles = StyleSheet.create({
  dock: { borderTopWidth: 2, paddingTop: 9, gap: gap.sm },
  top: { flexDirection: 'row', alignItems: 'center', gap: gap.sm },
  all: { flex: 1 },
  // Always as wide, so the line beside it doesn't move under a finger.
  said: { width: 130 },
  keys: { flexDirection: 'row', gap: gap.sm },
  wider: { flexGrow: 1.9 },
});
