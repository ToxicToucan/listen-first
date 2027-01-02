/** The bar that plays on Translate. It goes sentence by sentence, in the language that was heard last. */

import { useState, type ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Language } from '@/domain/language';
import type { Translation } from '@/domain/translation';

import { Bar, barKeys } from './dock';
import { KeepSentence } from './keep-sentence';
import { SpeedChoice } from './listening';
import { Key } from './parts';
import { useNarrationPart } from './use-desk';

type BothBarProps = {
  /** What Play says. */
  language: Language;
  isPlaying: boolean;
  /** Where this is, such as "2/14". */
  place?: string;
  isDisabled?: boolean;
  onPlay: () => void;
  onPause: () => void;
  /** Missing where there is no other sentence. */
  onBack?: () => void;
  onForward?: () => void;
  /** Back to the start of the text, or of the sentence when that is all there is. */
  onStart: () => void;
  track: ReactNode;
};

export function BothBar({
  language,
  isPlaying,
  place,
  isDisabled,
  onPlay,
  onPause,
  onBack,
  onForward,
  onStart,
  track,
}: BothBarProps) {
  const insets = useSafeAreaInsets();
  const speed = useNarrationPart((now) => now.speed);
  const [isOpen, setOpen] = useState(false);
  const name = language === 'fr' ? 'French' : 'English';
  return (
    <Bar
      insets={insets}
      said={[name, place].filter(Boolean).join(' · ')}
      track={track}
      sheet={<SpeedChoice />}
      isOpen={isOpen}
      onClose={() => setOpen(false)}>
      <Key icon="start" says="To the start" isDisabled={isDisabled} onPress={onStart} style={barKeys.key} />
      <Key
        icon="rewind"
        says="The sentence before"
        isDisabled={!onBack}
        onPress={() => onBack?.()}
        style={barKeys.key}
      />
      <Key
        icon={isPlaying ? 'pause' : 'play'}
        says={isPlaying ? 'Pause' : `Play the ${name}`}
        isMain
        isDisabled={isDisabled}
        onPress={isPlaying ? onPause : onPlay}
        style={barKeys.play}
      />
      <Key
        icon="skip"
        says="The next sentence"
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

type HeldBarProps = {
  /** What is held. */
  text: string;
  isPlaying: boolean;
  isLooping: boolean;
  /** The whole sentence is held already. */
  isAll: boolean;
  /** All that is translated together is held, so it can be kept. */
  whole: Translation | null;
  onPlay: () => void;
  onLoop: () => void;
  onStop: () => void;
  onAll: () => void;
  onLetGo: () => void;
};

/** The same bar while words are held. Play and Loop say only those. */
export function HeldBar({
  text,
  isPlaying,
  isLooping,
  isAll,
  whole,
  onPlay,
  onLoop,
  onStop,
  onAll,
  onLetGo,
}: HeldBarProps) {
  const insets = useSafeAreaInsets();
  const speed = useNarrationPart((now) => now.speed);
  const [isOpen, setOpen] = useState(false);
  return (
    <Bar
      insets={insets}
      said={`${isLooping ? 'Again and again: ' : ''}“${text}”`}
      sheet={<SpeedChoice />}
      isOpen={isOpen}
      onClose={() => setOpen(false)}>
      <Key
        icon={isPlaying ? 'pause' : 'play'}
        says={isPlaying ? 'Pause' : 'Play what is held'}
        isMain
        onPress={isPlaying ? onStop : onPlay}
        style={barKeys.key}
      />
      <Key
        icon="loop"
        says={isLooping ? 'Stop the loop' : 'Loop what is held'}
        isOn={isLooping}
        feel="hold"
        onPress={isLooping ? onStop : onLoop}
        style={barKeys.key}
      />
      {whole ? (
        <KeepSentence found={whole} label="Keep" style={styles.all} />
      ) : (
        <Key
          label="Sentence"
          says="Hold the whole sentence"
          isDisabled={isAll}
          onPress={onAll}
          style={styles.all}
        />
      )}
      <Key
        label={`${speed}×`}
        says={`Speed ${speed}`}
        isOn={isOpen}
        onPress={() => setOpen(!isOpen)}
        style={barKeys.speed}
      />
      <Key icon="close" says="Let go" onPress={onLetGo} style={barKeys.key} />
    </Bar>
  );
}

const styles = StyleSheet.create({ all: { flexGrow: 2.1, flexBasis: 0, paddingHorizontal: 0 } });
