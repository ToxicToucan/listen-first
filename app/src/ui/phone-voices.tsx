/** The voices that run on the iPhone itself: hearing them, getting them, picking one and making room again. */

import * as DocumentPicker from 'expo-document-picker';
import { router } from 'expo-router';
import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { OwnVoice } from '@/domain/own-voice';
import {
  dropPack,
  narrator,
  pickSpeaker,
  removeVoice,
  renameVoice,
  takeVoice,
  turnFavorite,
  type Desk,
} from '@/state/desk';
import type { PackState } from '@/voice/on-phone/pack-state';
import { megabytesOf, onPacks, packState, stopPack } from '@/voice/on-phone/packs';
import {
  firstSpeaker,
  isFrench,
  ownSpeaker,
  speakers,
  type PackId,
  type Speaker,
} from '@/voice/on-phone/speakers';
import { stopSample, turnSample, useSample } from '@/voice/sample';
import { groups, isFrenchGroup, oneOf, type Group, type SourceVoice } from '@/voice/source';

import { Field } from './field';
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

type ByGroupProps<T> = {
  all: T[];
  isPicked: (one: T) => boolean;
  isFavorite: (one: T) => boolean;
  /** `group` is for a row that isn't under the heading of its own group. */
  row: (one: T, group?: Group) => ReactNode;
};
const favorites = 'Favorites';
type Heading = Group | typeof favorites;

/**
 * Voices under the headings that every list of them has. Those with a star come first and stay in their own
 * group too. Only they and the groups of the picked voices start open, so the list stays short.
 */
export function ByGroup<T extends SourceVoice>({ all, isPicked, isFavorite, row }: ByGroupProps<T>) {
  const [turned, setTurned] = useState<Partial<Record<Heading, boolean>>>({});
  const others = all.filter(({ group }) => !group);
  return (
    <>
      {([favorites, ...groups] as const).map((group) => {
        const isTop = group === favorites;
        const found = all.filter((one) => (isTop ? isFavorite(one) : one.group === group));
        if (found.length === 0) return null;
        const picked = found.find(isPicked);
        const isOpen = turned[group] ?? (isTop || (!!picked && !isFavorite(picked)));
        return (
          <View key={group}>
            <GroupHead
              name={group}
              side={picked?.name ?? `${found.length}`}
              isOpen={isOpen}
              onPress={() => setTurned({ ...turned, [group]: !isOpen })}
            />
            {isOpen && found.map((one) => row(one, isTop ? one.group : undefined))}
          </View>
        );
      })}
      {others.map((one) => row(one))}
    </>
  );
}

type StarProps = { desk: Desk; voice: string; name: string };
/** The key that makes a voice a favorite. */
export function Star({ desk, voice, name }: StarProps) {
  const isOn = desk.favorites.includes(voice);
  return (
    <Key
      icon={isOn ? 'starred' : 'star'}
      isOn={isOn}
      says={isOn ? `Take ${name} out of the favorites` : `Make ${name} a favorite`}
      onPress={() => turnFavorite(voice)}
    />
  );
}

type GroupHeadProps = { name: Heading; side: string; isOpen: boolean; onPress: () => void };
function GroupHead({ name, side, isOpen, onPress }: GroupHeadProps) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${side}`}
      accessibilityState={{ expanded: isOpen }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.group,
        { backgroundColor: theme.background, borderColor: theme.line },
        pressed && styles.pressed,
      ]}>
      <Words kind="head" color={theme.onBackground} style={styles.sign}>
        {isOpen ? '−' : '+'}
      </Words>
      <View style={styles.grow}>
        <Words color={theme.onBackground}>{name}</Words>
        {name !== favorites && isFrenchGroup(name) && (
          <Words kind="small" color={theme.onBackgroundMuted}>
            Reads what is written in French
          </Words>
        )}
      </View>
      <Words kind="small" color={theme.onBackgroundMuted}>
        {side}
      </Words>
    </Pressable>
  );
}

const progressOf = (state: PackState) =>
  state.kind === 'loading'
    ? `Downloading, ${Math.round(state.done * 100)}%`
    : state.kind === 'preparing'
      ? 'Getting ready. Only needed once'
      : null;

export function PhoneVoices({ desk }: { desk: Desk }) {
  const { voice, french } = desk;
  const theme = useTheme();
  const states = usePacks();
  const heard = useSample();
  useEffect(() => stopSample, []);
  const [changing, setChanging] = useState<string | null>(null);
  const there = [...desk.ownVoices.map(ownSpeaker), ...speakers].filter(
    ({ from }) => states[from].kind !== 'none',
  );
  if (there.length === 0) return null;
  const isPicked = (one: Speaker) =>
    isFrench(one)
      ? states[one.from].kind === 'ready' && french === one.id
      : voice.from === one.from && voice.id === one.id;
  return (
    <Box title="On this iPhone" isMain>
      <ByGroup
        all={there}
        isPicked={isPicked}
        isFavorite={({ from, id }) => desk.favorites.includes(`${from}/${id}`)}
        row={(one, group) => {
          const state = states[one.from];
          const name = [packs[one.from].name, group && oneOf(group)].filter(Boolean).join(', ');
          const isReady = state.kind === 'ready';
          const { sample } = one;
          const own = desk.ownVoices.find(({ id }) => id === one.id);
          // In its own group, so that a favorite doesn't open twice.
          if (own && changing === own.id && !group)
            return <OwnVoiceBox key={own.id} voice={own} onDone={() => setChanging(null)} />;
          return (
            <VoiceRow
              key={one.id}
              name={one.name}
              says={
                isReady
                  ? name
                  : `${name}. ${progressOf(state) ?? `Tap to download ${megabytesOf(one.from)} MB`}`
              }
              isOn={isPicked(one)}
              onPress={() => {
                stopSample();
                void pickSpeaker(one);
              }}
              side={
                <View style={styles.side}>
                  <Star desk={desk} voice={`${one.from}/${one.id}`} name={one.name} />
                  {sample !== undefined && (
                    <Key
                      icon={heard === sample ? 'stop' : 'speaker'}
                      says={heard === sample ? `Stop ${one.name}` : `Hear ${one.name}`}
                      onPress={() => {
                        narrator.pause();
                        turnSample(sample);
                      }}
                    />
                  )}
                  {own && !group && (
                    <Key icon="pen" says={`Change ${one.name}`} onPress={() => setChanging(own.id)} />
                  )}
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
      {states.pokka.kind !== 'none' && (
        <View style={[styles.pack, { borderColor: theme.line }]}>
          <View style={styles.grow}>
            <Words>A voice of your own</Words>
            <Words kind="small" color={theme.muted}>
              From a voice file made for Pokka. It stays on this iPhone.
            </Words>
          </View>
          <Key label="Add" says="Add a voice from a file" onPress={() => void pickVoiceFile()} />
        </View>
      )}
    </Box>
  );
}

async function pickVoiceFile() {
  const { assets } = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true });
  if (assets?.[0]) await takeVoice(assets[0].uri, assets[0].name);
}

/** Changes the name of a voice from a file, or deletes it. */
function OwnVoiceBox({ voice, onDone }: { voice: OwnVoice; onDone: () => void }) {
  const theme = useTheme();
  const [name, setName] = useState(voice.name);
  const done = () => {
    renameVoice(voice.id, name);
    onDone();
  };
  return (
    <View style={[styles.pack, { borderColor: theme.line }]}>
      <Field
        label="Name of the voice"
        value={name}
        onChangeText={setName}
        onSubmitEditing={done}
        returnKeyType="done"
        maxLength={40}
        autoFocus
        style={styles.grow}
      />
      <Key icon="done" says="Keep the name" isMain onPress={done} />
      <Key
        icon="bin"
        says={`Delete ${voice.name}`}
        onPress={() => {
          onDone();
          void removeVoice(voice);
        }}
      />
    </View>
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
              Natural voices, British, American and French, that run on the iPhone itself. They also work
              without internet.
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
  side: { paddingRight: gap.md, flexDirection: 'row', gap: 6 },
  group: {
    minHeight: 48,
    paddingHorizontal: gap.md,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    marginTop: -1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: gap.md,
  },
  pressed: { opacity: 0.6 },
  sign: { width: 12 },
  pack: { flexDirection: 'row', alignItems: 'center', gap: gap.md, padding: gap.md, borderTopWidth: 1 },
  offer: { padding: gap.md, gap: gap.md },
});
