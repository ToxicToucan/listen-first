/** The voices that run on the iPhone itself: hearing them, getting them, picking one and making room again. */

import { router } from 'expo-router';
import { useEffect, useSyncExternalStore, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { dropPack, narrator, pickSpeaker, type Desk } from '@/state/desk';
import type { PackState } from '@/voice/on-phone/pack-state';
import { megabytesOf, onPacks, packState, stopPack } from '@/voice/on-phone/packs';
import { firstSpeaker, isFrench, speakers, type PackId } from '@/voice/on-phone/speakers';
import { playSample, stopSample } from '@/voice/sample';
import { groups, isFrenchGroup, type SourceVoice } from '@/voice/source';

import { Box, Key, VoiceRow, Words } from './parts';
import { gap, useTheme } from './theme';

const packIds: PackId[] = ['kokoro', 'phonon', 'pokka'];
const packs: Record<PackId, { name: string; about: string }> = {
  kokoro: { name: 'Kokoro', about: 'Calm. The light follows each word exactly.' },
  phonon: { name: 'Phonon', about: 'Lively and quick. The light is a good guess.' },
  pokka: { name: 'Pokka', about: 'Quick, and also speaks French. The light follows each word.' },
};

function usePacks(): Record<PackId, PackState> {
  const kokoro = useSyncExternalStore(onPacks, () => packState('kokoro'));
  const phonon = useSyncExternalStore(onPacks, () => packState('phonon'));
  const pokka = useSyncExternalStore(onPacks, () => packState('pokka'));
  return { kokoro, phonon, pokka };
}

/** Voices under the four headings that every list of them has. */
export function ByGroup<T extends SourceVoice>({ all, row }: { all: T[]; row: (one: T) => ReactNode }) {
  const theme = useTheme();
  const others = all.filter(({ group }) => !group);
  return (
    <>
      {groups.map((group) => {
        const found = all.filter((one) => one.group === group);
        return (
          found.length > 0 && (
            <View key={group}>
              <View style={[styles.group, { backgroundColor: theme.background, borderColor: theme.line }]}>
                <Words kind="small" color={theme.onBackground} accessibilityRole="header">
                  {isFrenchGroup(group) ? `${group}, for what is in French` : group}
                </Words>
              </View>
              {found.map(row)}
            </View>
          )
        );
      })}
      {others.map(row)}
    </>
  );
}

const progressOf = (state: PackState) =>
  state.kind === 'loading'
    ? `Downloading, ${Math.round(state.done * 100)}%`
    : state.kind === 'preparing'
      ? 'Getting ready. Only needed once'
      : null;

export function PhoneVoices({ desk: { voice, french } }: { desk: Desk }) {
  const theme = useTheme();
  const states = usePacks();
  useEffect(() => stopSample, []);
  const there = speakers.filter(({ from }) => states[from].kind !== 'none');
  if (there.length === 0) return null;
  return (
    <Box title="On this iPhone" isMain>
      <ByGroup
        all={there}
        row={(one) => {
          const state = states[one.from];
          const { name } = packs[one.from];
          const isReady = state.kind === 'ready';
          return (
            <VoiceRow
              key={one.id}
              name={one.name}
              says={
                isReady
                  ? name
                  : `${name}. ${progressOf(state) ?? `Tap to download ${megabytesOf(one.from)} MB`}`
              }
              isOn={
                isFrench(one) ? isReady && french === one.id : voice.from === one.from && voice.id === one.id
              }
              onPress={() => {
                stopSample();
                void pickSpeaker(one);
              }}
              side={
                <View style={styles.side}>
                  <Key
                    icon="speaker"
                    says={`Hear ${one.name}`}
                    onPress={() => {
                      narrator.pause();
                      playSample(one.sample);
                    }}
                  />
                </View>
              }
            />
          );
        }}
      />
      {packIds
        .filter((id) => states[id].kind !== 'none')
        .map((id) => (
          <View key={id} style={[styles.pack, { borderColor: theme.line }]}>
            <View style={styles.grow}>
              <Words>{packs[id].name}</Words>
              <Words kind="small" color={states[id].kind === 'failed' ? theme.danger : theme.muted}>
                {sayPack(id, states[id])}
              </Words>
            </View>
            {states[id].kind === 'ready' && (
              <Key icon="bin" says={`Remove the voices of ${packs[id].name}`} onPress={() => dropPack(id)} />
            )}
            {states[id].kind === 'loading' && <Key label="Stop" onPress={() => stopPack(id)} />}
          </View>
        ))}
    </Box>
  );
}

function sayPack(id: PackId, state: PackState) {
  if (state.kind === 'failed') return `That didn’t work. ${state.reason}`;
  if (state.kind === 'ready') return `${packs[id].about} Takes ${megabytesOf(id)} MB.`;
  return progressOf(state) ?? packs[id].about;
}

/** On Home, until the first of them is there. */
export function VoiceOffer() {
  const theme = useTheme();
  const states = usePacks();
  const all = packIds.map((id) => states[id]);
  if (all.every(({ kind }) => kind === 'none') || all.some(({ kind }) => kind === 'ready')) return null;
  const busy = all.map(progressOf).find(Boolean);
  const failed = all.find((state) => state.kind === 'failed');
  return (
    <Box title="Get a better voice">
      <View style={styles.offer}>
        {busy ? (
          <Words>{busy}. You can listen meanwhile.</Words>
        ) : (
          <>
            {failed && <Words color={theme.danger}>That didn’t work. {failed.reason}</Words>}
            <Words>
              Natural voices, British and American, that run on the iPhone itself. They also work without
              internet.
            </Words>
            <Key
              isMain
              label={`Get ${firstSpeaker.name} (${megabytesOf(firstSpeaker.from)} MB)`}
              onPress={() => void pickSpeaker()}
            />
            <Key label="Hear them all" onPress={() => router.push('/voices')} />
          </>
        )}
      </View>
    </Box>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  side: { paddingRight: gap.md },
  group: {
    paddingHorizontal: gap.md,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    marginTop: -1,
  },
  pack: { flexDirection: 'row', alignItems: 'center', gap: gap.md, padding: gap.md, borderTopWidth: 1 },
  offer: { padding: gap.md, gap: gap.md },
});
