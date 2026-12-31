/** Who can talk on the iPhone itself, in the four groups that every list of voices has. */

import type { OwnVoice } from '@/domain/own-voice';

import { isFrenchGroup, ownGroup, type Group, type SourceVoice } from '../source';

export type PackId = 'kokoro' | 'phonon' | 'pokka';
/** Voices of the player's own have no sample. */
export type Speaker = SourceVoice & { id: string; from: PackId; group: Group; sample?: number };

/**
 * The names that Pokka's own files have. The French men and our own voices aren't in its download, so they are in the app.
 * A file's name has to start with its language, and with `en-gb` for British: the engine takes the accent from it.
 */
export const presets: Record<string, { file: string; own?: number }> = {
  stuart: { file: 'en-gb-m2' },
  arthur: { file: 'en-gb-m' },
  oliver: { file: 'en-gb-m3' },
  clara: { file: 'en-gb-f' },
  narrator: { file: 'en-gb-own-narrator', own: require('../../../assets/voices/pokka/narrator.bin') },
  reaper: { file: 'en-gb-own-reaper', own: require('../../../assets/voices/pokka/reaper.bin') },
  'reaper-dramatic': {
    file: 'en-gb-own-reaper-dramatic',
    own: require('../../../assets/voices/pokka/reaper-dramatic.bin'),
  },
  walter: { file: 'en-us-m' },
  dean: { file: 'en-us-m2' },
  grace: { file: 'en-us-f' },
  june: { file: 'en-us-f2' },
  sylvie: { file: 'fr' },
  luc: { file: 'fr-m1', own: require('../../../assets/voices/pokka/fr-m1.bin') },
  marcel: { file: 'fr-m2', own: require('../../../assets/voices/pokka/fr-m2.bin') },
  theo: { file: 'fr-m3', own: require('../../../assets/voices/pokka/fr-m3.bin') },
};

/** The files with Kokoro's speakers. Phonon has its own in its download. */
export const styles: Record<string, number> = {
  emma: require('../../../assets/voices/emma.bin'),
  isabella: require('../../../assets/voices/isabella.bin'),
  george: require('../../../assets/voices/george.bin'),
  fable: require('../../../assets/voices/fable.bin'),
  heart: require('../../../assets/voices/heart.bin'),
  michael: require('../../../assets/voices/michael.bin'),
};

const of = (from: PackId, name: string, group: Group, sample: number): Speaker => ({
  id: name.toLowerCase().replace('é', 'e').replace(' ', '-'),
  name,
  from,
  group,
  sample,
  accent: group.split(' ')[0],
  family: { kokoro: 'Kokoro', phonon: 'Phonon', pokka: 'Pokka' }[from],
});

/** The owner's own favorites, until the stars are changed. */
export const firstFavorites = [
  'kokoro/heart',
  'kokoro/michael',
  'phonon/maeve',
  'phonon/spencer',
  'phonon/hugh',
];

export const speakers: Speaker[] = [
  of('kokoro', 'George', 'British men', require('../../../assets/voices/samples/kokoro-george.m4a')),
  of('kokoro', 'Fable', 'British men', require('../../../assets/voices/samples/kokoro-fable.m4a')),
  of('phonon', 'Hugh', 'British men', require('../../../assets/voices/samples/phonon-hugh.m4a')),
  of('phonon', 'Spencer', 'British men', require('../../../assets/voices/samples/phonon-spencer.m4a')),
  of('phonon', 'Edwin', 'British men', require('../../../assets/voices/samples/phonon-edwin.m4a')),
  of('pokka', 'Stuart', 'British men', require('../../../assets/voices/samples/pokka-stuart.m4a')),
  of('pokka', 'Arthur', 'British men', require('../../../assets/voices/samples/pokka-arthur.m4a')),
  of('pokka', 'Oliver', 'British men', require('../../../assets/voices/samples/pokka-oliver.m4a')),
  of('pokka', 'Narrator', 'British men', require('../../../assets/voices/samples/pokka-narrator.m4a')),
  of('pokka', 'Reaper', 'British men', require('../../../assets/voices/samples/pokka-reaper.m4a')),
  of(
    'pokka',
    'Reaper Dramatic',
    'British men',
    require('../../../assets/voices/samples/pokka-reaper-dramatic.m4a'),
  ),
  of('kokoro', 'Emma', 'British women', require('../../../assets/voices/samples/kokoro-emma.m4a')),
  of('kokoro', 'Isabella', 'British women', require('../../../assets/voices/samples/kokoro-isabella.m4a')),
  of('phonon', 'Bryony', 'British women', require('../../../assets/voices/samples/phonon-bryony.m4a')),
  of('phonon', 'Imogen', 'British women', require('../../../assets/voices/samples/phonon-imogen.m4a')),
  of('phonon', 'Maeve', 'British women', require('../../../assets/voices/samples/phonon-maeve.m4a')),
  of('pokka', 'Clara', 'British women', require('../../../assets/voices/samples/pokka-clara.m4a')),
  of('kokoro', 'Michael', 'American men', require('../../../assets/voices/samples/kokoro-michael.m4a')),
  of('phonon', 'Easton', 'American men', require('../../../assets/voices/samples/phonon-easton.m4a')),
  of('pokka', 'Walter', 'American men', require('../../../assets/voices/samples/pokka-walter.m4a')),
  of('pokka', 'Dean', 'American men', require('../../../assets/voices/samples/pokka-dean.m4a')),
  of('kokoro', 'Heart', 'American women', require('../../../assets/voices/samples/kokoro-heart.m4a')),
  of('phonon', 'Zoey', 'American women', require('../../../assets/voices/samples/phonon-zoey.m4a')),
  of('pokka', 'Grace', 'American women', require('../../../assets/voices/samples/pokka-grace.m4a')),
  of('pokka', 'June', 'American women', require('../../../assets/voices/samples/pokka-june.m4a')),
  of('pokka', 'Sylvie', 'French women', require('../../../assets/voices/samples/pokka-sylvie.m4a')),
  of('pokka', 'Luc', 'French men', require('../../../assets/voices/samples/pokka-luc.m4a')),
  of('pokka', 'Marcel', 'French men', require('../../../assets/voices/samples/pokka-marcel.m4a')),
  of('pokka', 'Théo', 'French men', require('../../../assets/voices/samples/pokka-theo.m4a')),
];
/** The one to start with. */
export const firstSpeaker = (speakers.find(({ id }) => id === 'reaper-dramatic') ??
  speakers.find(({ id }) => id === 'emma'))!;
let own: OwnVoice[] = [];
/** The voices of the player's own, which Pokka says. The desk keeps the list. */
export const setOwnVoices = (voices: OwnVoice[]) => void (own = voices);
export const ownVoiceOf = (id: string) => own.find((one) => one.id === id);
export const ownSpeaker = ({ id, name, accent }: OwnVoice): Speaker => ({
  id,
  name,
  accent,
  from: 'pokka',
  family: 'Pokka',
  group: ownGroup,
});
export const speakerOf = (id: string): Speaker | undefined => {
  const mine = ownVoiceOf(id);
  return mine ? ownSpeaker(mine) : speakers.find((one) => one.id === id);
};
export const isFrench = ({ group }: Speaker) => isFrenchGroup(group);
export const firstFrench = speakers.find(isFrench)!;
