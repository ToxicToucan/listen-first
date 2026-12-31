/** Which voice reads: those that run on the iPhone, those on a PC once it is connected, and the ones iOS has. */

import * as Clipboard from 'expo-clipboard';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { connectPc, forgetPc, lookForPc, pickVoice, tell, type Desk } from '@/state/desk';
import { Note } from '@/ui/note';
import { ByGroup, PhoneVoices, Star } from '@/ui/phone-voices';
import { Box, Key, VoiceRow, Words } from '@/ui/parts';
import { gap, useTheme } from '@/ui/theme';
import { useDesk } from '@/ui/use-desk';
import { phoneVoices, type PhoneVoice } from '@/voice/phone';
import { oneOf } from '@/voice/source';

const pasteLink = async () => {
  if (!(await connectPc(await Clipboard.getStringAsync().catch(() => ''))))
    tell('That isn’t the link from your PC.');
};

export default function Voices() {
  const insets = useSafeAreaInsets();
  const desk = useDesk();
  const [phone, setPhone] = useState<PhoneVoice[]>([]);
  useEffect(() => {
    phoneVoices().then(setPhone, () => undefined);
    void lookForPc();
  }, []);
  const isPhone = desk.voice.from === 'phone';
  return (
    <View style={styles.fill}>
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: Math.max(insets.top, 20),
            paddingBottom: insets.bottom + 90,
            paddingLeft: gap.lg + insets.left,
            paddingRight: gap.lg + insets.right,
          },
        ]}>
        <View style={styles.head}>
          <Key
            icon="back"
            says="Back"
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
          />
          <Words kind="title" accessibilityRole="header">
            Voices
          </Words>
        </View>
        <PhoneVoices desk={desk} />
        <PcBox desk={desk} />
        <Box title="The iPhone’s own voices">
          <VoiceRow
            name="The iPhone’s choice"
            says="Works everywhere, also without internet"
            isOn={isPhone && !desk.voice.id}
            onPress={() => pickVoice({ from: 'phone', id: '' })}
          />
          {phone.map(({ id, name, language, isBetter }) => (
            <VoiceRow
              key={id}
              name={name}
              says={[accents[language] ?? language, isBetter && 'better quality'].filter(Boolean).join(', ')}
              isOn={isPhone && desk.voice.id === id}
              onPress={() => pickVoice({ from: 'phone', id })}
            />
          ))}
        </Box>
      </ScrollView>
      <Note bottom={insets.bottom + 18} />
    </View>
  );
}

const accents: Record<string, string> = {
  'en-US': 'American',
  'en-GB': 'British',
  'en-AU': 'Australian',
  'en-IE': 'Irish',
  'en-IN': 'Indian',
  'en-ZA': 'South African',
};

function PcBox({ desk }: { desk: Desk }) {
  const { pc, voice } = desk;
  const theme = useTheme();
  if (!pc) {
    return (
      <Box title="On your PC">
        <View style={styles.words}>
          <Words>
            Optional. Larger voices, made by your own PC and sent over your Wi-Fi. With Tailscale on both,
            they work away from home too.
          </Words>
          <Words>1. On the PC, double-click “start”. It shows a code.</Words>
          <Words>2. Point the iPhone’s camera at the code and tap the link.</Words>
          <Key label="Paste the link instead" onPress={() => void pasteLink()} />
        </View>
      </Box>
    );
  }
  const said = {
    looking: 'Looking for it…',
    here: 'Connected',
    gone: 'Doesn’t answer. Is it on, with the voices started? The iPhone has to be on the same Wi-Fi, or both on Tailscale.',
    key: 'Has a new code. Scan it again.',
  }[pc.state];
  return (
    <Box
      title={pc.answer ? `On ${pc.answer.name}` : 'On your PC'}
      right={<Key icon="turn" says="Look for the PC again" onPress={() => void lookForPc()} />}>
      <View style={styles.words}>
        <Words color={pc.state === 'here' ? theme.done : pc.state === 'looking' ? theme.muted : theme.danger}>
          {said}
        </Words>
      </View>
      <ByGroup
        all={pc.answer?.voices ?? []}
        isPicked={({ id }) => voice.from === 'pc' && voice.id === id}
        isFavorite={({ id }) => desk.favorites.includes(`pc/${id}`)}
        row={({ id, name, family, accent, group }, away) => (
          <VoiceRow
            key={id}
            name={name}
            says={
              away ? `${family}, ${oneOf(away)}` : group?.startsWith(accent) ? family : `${family}, ${accent}`
            }
            isOn={voice.from === 'pc' && voice.id === id}
            onPress={() => pickVoice({ from: 'pc', id })}
            side={
              <View style={styles.side}>
                <Star desk={desk} voice={`pc/${id}`} name={name} />
              </View>
            }
          />
        )}
      />
      <View style={styles.words}>
        <Key label="Forget this PC" onPress={forgetPc} />
      </View>
    </Box>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: { gap: gap.lg, width: '100%', maxWidth: 640, alignSelf: 'center' },
  head: { flexDirection: 'row', alignItems: 'center', gap: gap.md },
  side: { paddingRight: gap.md },
  words: { padding: gap.md, gap: gap.md },
});
