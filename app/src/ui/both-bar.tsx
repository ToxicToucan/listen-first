/** The bar that plays on Translate. It goes sentence by sentence, in the language that was heard last. */

import { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Language } from '@/domain/language';

import { Bar, barKeys } from './dock';
import { SpeedChoice } from './listening';
import { Key } from './parts';
import { useNarrationPart } from './use-desk';

type BothBarProps = {
  /** What Play says. */
  language: Language;
  isPlaying: boolean;
  /** Where this is, such as "sentence 2 of 14". */
  place?: string;
  isDisabled?: boolean;
  onPlay: () => void;
  onPause: () => void;
  /** Missing where there is no other sentence. */
  onBack?: () => void;
  onForward?: () => void;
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
}: BothBarProps) {
  const insets = useSafeAreaInsets();
  const speed = useNarrationPart((now) => now.speed);
  const [isOpen, setOpen] = useState(false);
  const name = language === 'fr' ? 'French' : 'English';
  return (
    <Bar
      insets={insets}
      said={[name, place].filter(Boolean).join(' · ')}
      sheet={<SpeedChoice />}
      isOpen={isOpen}
      onClose={() => setOpen(false)}>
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
