/** Speed, the sleep timer and the rest of what changes how it is heard. It opens from the bar that plays. */

import { useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { changeExtras, narrator, setAwake, setOwnSound, setSkip, setSpeed } from '@/state/desk';
import { skipLengths, speeds, type Sleep } from '@/voice/narrator';

import { Key, Words } from './parts';
import { gap, useTheme } from './theme';
import { useExtras } from './use-store';
import { useDesk, useNarrationPart } from './use-desk';

/** What the timer will do, or null without one. */
export function sleepWords(sleep: Sleep | null): string | null {
  if (!sleep) return null;
  if (sleep === 'part') return 'stops at the end of this';
  const minutes = Math.ceil((sleep.until - Date.now()) / 60_000);
  return minutes > 0 ? `stops in ${minutes} min` : 'stops after this sentence';
}

const timers = [15, 30, 60];

export function Listening() {
  const { doc, sections, pages, hasOwnSound } = useDesk();
  const isTimed = useNarrationPart((now) => now.sleep !== null);
  const minutesSet = useNarrationPart(({ sleep }) => (sleep && sleep !== 'part' ? (sleep.minutes ?? 0) : 0));
  const timer = useNarrationPart((now) => sleepWords(now.sleep) ?? '');
  const isPart = useNarrationPart((now) => now.sleep === 'part');
  const most = useWindowDimensions().height * 0.5;
  const [inside, setInside] = useState(0);
  const { french, practice, isHiding } = useExtras();
  const part =
    doc?.kind === 'pages' && pages.length > 1 ? 'Page end' : sections.length > 1 ? 'Section end' : null;
  return (
    <ScrollView
      style={{ maxHeight: most }}
      contentContainerStyle={styles.all}
      // Without anything to scroll, a swipe down closes it wherever it starts.
      scrollEnabled={inside > most}
      onContentSizeChange={(_, tall) => setInside(tall)}>
      <SpeedChoice />
      {doc && (
        <Choices name="This voice and speed are for">
          <Key label="All texts" isOn={!hasOwnSound} onPress={() => setOwnSound(false)} style={styles.key} />
          <Key
            label="Only this one"
            isOn={hasOwnSound}
            onPress={() => setOwnSound(true)}
            style={styles.key}
          />
        </Choices>
      )}
      {french && (
        <Choices name="Each French sentence">
          {[1, 2, 3].map((times) => (
            <Key
              key={times}
              label={`${times}×`}
              says={`Say each French sentence ${times} times`}
              isOn={practice.times === times}
              onPress={() => changeExtras({ practice: { ...practice, times } })}
              style={styles.key}
            />
          ))}
          <Key
            label="Gap"
            says="Leave time to say it yourself"
            isOn={practice.hasGap}
            onPress={() => changeExtras({ practice: { ...practice, hasGap: !practice.hasGap } })}
            style={styles.key}
          />
          <Key
            label="Hide"
            says="Hide the French until it is heard"
            isOn={isHiding}
            onPress={() => changeExtras({ isHiding: !isHiding })}
            style={styles.key}
          />
        </Choices>
      )}
      <Choices name={timer ? `Sleep timer, ${timer}` : 'Sleep timer, in minutes'}>
        <Key label="Off" isOn={!isTimed} onPress={() => narrator.setSleep(null)} style={styles.key} />
        {timers.map((minutes) => (
          <Key
            key={minutes}
            label={String(minutes)}
            says={`Stop after ${minutes} minutes`}
            isOn={minutes === minutesSet}
            onPress={() => narrator.setSleep({ until: Date.now() + minutes * 60_000, minutes })}
            style={styles.key}
          />
        ))}
        {part && (
          <Key label={part} isOn={isPart} onPress={() => narrator.setSleep('part')} style={styles.wide} />
        )}
      </Choices>
      <SkipChoice />
      <ScreenChoice />
    </ScrollView>
  );
}

/** These three are also on the page of settings, where the words have another color. */
export function SpeedChoice({ color }: { color?: string }) {
  const speed = useNarrationPart((now) => now.speed);
  const { hasOwnSound } = useDesk();
  // Beside the page on an open iPhone Duo six in a row are narrower than "0.75".
  const [isNarrow, setNarrow] = useState(false);
  return (
    <Choices
      color={color}
      name={hasOwnSound ? 'Speed, for this text only' : 'Speed'}
      onWidth={(width) => setNarrow(width < 340)}>
      {speeds.map((one) => (
        <Key
          key={one}
          label={String(one)}
          says={`${one} times as fast`}
          isOn={one === speed}
          onPress={() => setSpeed(one)}
          style={[styles.key, isNarrow && styles.third]}
        />
      ))}
    </Choices>
  );
}

export function SkipChoice({ color }: { color?: string }) {
  const { skip } = useDesk();
  return (
    <Choices color={color} name="Arrows skip, in seconds">
      {skipLengths.map((seconds) => (
        <Key
          key={seconds}
          label={String(seconds)}
          says={`Skip ${seconds} seconds`}
          isOn={seconds === skip}
          onPress={() => setSkip(seconds)}
          style={styles.key}
        />
      ))}
    </Choices>
  );
}

export function ScreenChoice({ color }: { color?: string }) {
  const { isAwake } = useDesk();
  return (
    <Choices color={color} name="Screen while reading">
      <Key label="Turns off" isOn={!isAwake} onPress={() => setAwake(false)} style={styles.key} />
      <Key label="Stays on" isOn={isAwake} onPress={() => setAwake(true)} style={styles.key} />
    </Choices>
  );
}

export function Choices({
  name,
  color,
  onWidth,
  children,
}: {
  name: string;
  color?: string;
  onWidth?: (width: number) => void;
  children: React.ReactNode;
}) {
  const theme = useTheme();
  return (
    <View style={styles.group}>
      <Words kind="small" color={color ?? theme.onBarMuted}>
        {name}
      </Words>
      <View
        style={styles.keys}
        onLayout={onWidth && (({ nativeEvent }) => onWidth(nativeEvent.layout.width))}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  all: { gap: gap.md, paddingBottom: gap.sm, paddingRight: 3 },
  group: { gap: 6 },
  keys: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  key: { flexGrow: 1, flexBasis: 0, paddingHorizontal: 0, width: undefined },
  third: { flexBasis: '30%' },
  wide: { flexGrow: 2.4, flexBasis: 0, paddingHorizontal: 0 },
});
