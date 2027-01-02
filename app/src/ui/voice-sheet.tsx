/** A few voices to change to from any page, for English and for French. Everything else about voices is a tap further. */

import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { quickVoices, type QuickVoice } from '@/domain/quick-voices';
import { pickSpeaker, pickVoice, type Desk } from '@/state/desk';
import { store } from '@/state/store';
import { packState } from '@/voice/on-phone/packs';
import { isFrench, ownSpeaker, speakerOf, speakers } from '@/voice/on-phone/speakers';

import { Key, Words } from './parts';
import { Beside, Sheet } from './sheet';
import { gap, useTheme } from './theme';
import { useDesk } from './use-desk';
import { useExtras, useStore } from './use-store';

const sheet = store({ isOpen: false });
export const turnVoices = () => sheet.set({ isOpen: !sheet.get().isOpen });
export const useVoicesOpen = () => useStore(sheet).isOpen;
const close = () => sheet.set({ isOpen: false });

/** Lies over every page, and beside the strip with the clock. */
export function VoiceSheet() {
  const insets = useSafeAreaInsets();
  const isOpen = useVoicesOpen();
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {isOpen && <Beside onClose={close} />}
      <Sheet isOpen={isOpen} onClose={close} isAtBottom>
        <View style={{ paddingBottom: insets.bottom, paddingLeft: insets.left, paddingRight: insets.right }}>
          <Voices />
        </View>
      </Sheet>
    </View>
  );
}

/** Those that can speak now. A download doesn't start from here. */
function voicesNow({ ownVoices, pc }: Desk): QuickVoice[] {
  const here = [...ownVoices.map(ownSpeaker), ...speakers]
    .filter(({ from }) => packState(from).kind === 'ready')
    .map((one) => ({ from: one.from, id: one.id, name: one.name, isFrench: isFrench(one) }));
  const there = pc?.state === 'here' ? (pc.answer?.voices ?? []) : [];
  return [
    ...here,
    ...there.map(({ id, name }) => ({ from: 'pc' as const, id, name, isFrench: false })),
    { from: 'phone', id: '', name: 'The iPhone’s', isFrench: false },
  ];
}

function Voices() {
  const theme = useTheme();
  const desk = useDesk();
  const { french } = useExtras();
  const { height } = useWindowDimensions();
  // Worked out once, so nothing moves under a finger that tries one after another.
  const [all] = useState(() => voicesNow(desk));
  const [english] = useState(() => quickVoices(all, false, desk.favorites, desk.voice));
  const [inFrench] = useState(() =>
    quickVoices(all, true, desk.favorites, {
      from: speakerOf(desk.french)?.from ?? 'phone',
      id: desk.french,
    }),
  );
  const pick = ({ from, id }: QuickVoice) =>
    from === 'pc' || from === 'phone' ? pickVoice({ from, id }) : void pickSpeaker(speakerOf(id));
  const hasFrench = french && inFrench.length > 0;
  return (
    <View style={styles.all}>
      <ScrollView style={{ maxHeight: height * 0.55 }} contentContainerStyle={styles.list}>
        {desk.hasOwnSound && desk.doc && (
          <Words kind="small" color={theme.onBarMuted} numberOfLines={2}>
            {`Only for “${desk.doc.title}”`}
          </Words>
        )}
        <Choice
          title={hasFrench ? 'Voice for English' : 'Voice'}
          voices={english}
          isPicked={({ from, id }) => desk.voice.from === from && desk.voice.id === id}
          onPick={pick}
        />
        {hasFrench && (
          <Choice
            title="Voice for French"
            voices={inFrench}
            isPicked={({ id }) => desk.french === id}
            onPick={pick}
          />
        )}
      </ScrollView>
      <Key
        label="All voices"
        icon="open"
        onPress={() => {
          close();
          router.navigate('/voices');
        }}
      />
    </View>
  );
}

type ChoiceProps = {
  title: string;
  voices: QuickVoice[];
  isPicked: (voice: QuickVoice) => boolean;
  onPick: (voice: QuickVoice) => void;
};
function Choice({ title, voices, isPicked, onPick }: ChoiceProps) {
  const theme = useTheme();
  return (
    <View style={styles.choice}>
      <Words kind="small" color={theme.onBarMuted}>
        {title}
      </Words>
      <View style={styles.keys}>
        {voices.map((voice) => (
          <Key
            key={`${voice.from}/${voice.id}`}
            label={voice.name}
            says={`${voice.name}, ${title.toLowerCase().replace('french', 'French').replace('english', 'English')}`}
            isOn={isPicked(voice)}
            onPress={() => onPick(voice)}
            style={styles.key}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  all: { gap: gap.md, width: '100%', maxWidth: 640, alignSelf: 'center' },
  list: { gap: gap.md, paddingBottom: 4 },
  choice: { gap: 6 },
  keys: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  key: { flexGrow: 1, minWidth: 84, paddingHorizontal: gap.sm },
});
