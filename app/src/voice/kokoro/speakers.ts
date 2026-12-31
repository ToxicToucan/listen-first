/** Who can talk with Kokoro. The British ones come first, and Emma is the one to start with. */

import type { SourceVoice } from '../source';

export const speakers: (SourceVoice & { file: number; isBritish: boolean })[] = [
  {
    id: 'emma',
    name: 'Emma',
    accent: 'British',
    isBritish: true,
    file: require('../../../assets/voices/emma.bin'),
  },
  {
    id: 'isabella',
    name: 'Isabella',
    accent: 'British',
    isBritish: true,
    file: require('../../../assets/voices/isabella.bin'),
  },
  {
    id: 'george',
    name: 'George',
    accent: 'British',
    isBritish: true,
    file: require('../../../assets/voices/george.bin'),
  },
  {
    id: 'fable',
    name: 'Fable',
    accent: 'British',
    isBritish: true,
    file: require('../../../assets/voices/fable.bin'),
  },
  {
    id: 'heart',
    name: 'Heart',
    accent: 'American',
    isBritish: false,
    file: require('../../../assets/voices/heart.bin'),
  },
  {
    id: 'michael',
    name: 'Michael',
    accent: 'American',
    isBritish: false,
    file: require('../../../assets/voices/michael.bin'),
  },
].map((one) => ({ ...one, family: 'Kokoro' }));
