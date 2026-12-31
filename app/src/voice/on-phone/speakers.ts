/** Who can talk on the iPhone itself, in the four groups that every list of voices has. */

import type { Group, SourceVoice } from '../source';

export type PackId = 'kokoro' | 'phonon';
export type Speaker = SourceVoice & { id: string; from: PackId; group: Group; sample: number };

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
  id: name.toLowerCase(),
  name,
  from,
  group,
  sample,
  accent: group.startsWith('British') ? 'British' : 'American',
  family: from === 'kokoro' ? 'Kokoro' : 'Phonon',
});

export const speakers: Speaker[] = [
  of('kokoro', 'George', 'British men', require('../../../assets/voices/samples/kokoro-george.m4a')),
  of('kokoro', 'Fable', 'British men', require('../../../assets/voices/samples/kokoro-fable.m4a')),
  of('phonon', 'Hugh', 'British men', require('../../../assets/voices/samples/phonon-hugh.m4a')),
  of('phonon', 'Spencer', 'British men', require('../../../assets/voices/samples/phonon-spencer.m4a')),
  of('phonon', 'Edwin', 'British men', require('../../../assets/voices/samples/phonon-edwin.m4a')),
  of('kokoro', 'Emma', 'British women', require('../../../assets/voices/samples/kokoro-emma.m4a')),
  of('kokoro', 'Isabella', 'British women', require('../../../assets/voices/samples/kokoro-isabella.m4a')),
  of('phonon', 'Bryony', 'British women', require('../../../assets/voices/samples/phonon-bryony.m4a')),
  of('phonon', 'Imogen', 'British women', require('../../../assets/voices/samples/phonon-imogen.m4a')),
  of('phonon', 'Maeve', 'British women', require('../../../assets/voices/samples/phonon-maeve.m4a')),
  of('kokoro', 'Michael', 'American men', require('../../../assets/voices/samples/kokoro-michael.m4a')),
  of('phonon', 'Easton', 'American men', require('../../../assets/voices/samples/phonon-easton.m4a')),
  of('kokoro', 'Heart', 'American women', require('../../../assets/voices/samples/kokoro-heart.m4a')),
  of('phonon', 'Zoey', 'American women', require('../../../assets/voices/samples/phonon-zoey.m4a')),
];
/** The one to start with. */
export const firstSpeaker = speakers.find(({ id }) => id === 'emma')!;
export const speakerOf = (id: string): Speaker | undefined => speakers.find((one) => one.id === id);
