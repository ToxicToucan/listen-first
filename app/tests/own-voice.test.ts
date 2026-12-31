/** Voices from files of the player's own: what is taken, and what it asks for. The sound itself is tested in pokka/src/finish.rs. */
jest.mock('expo-file-system', () => ({}));
jest.mock('@/voice/on-phone/packs', () => ({}));
import { readFileSync } from 'fs';
import { presetOf, readOwnVoice } from '@/domain/own-voice';
import { finishOf } from '@/voice/on-phone/pokka';
import { firstSpeaker, isFrench, presets } from '@/voice/on-phone/speakers';

const fileWith = (head: object, bytes = 64 * 4) => {
  const said = new TextEncoder().encode(JSON.stringify(head));
  const file = new Uint8Array(8 + said.length + bytes);
  new DataView(file.buffer).setUint32(0, said.length, true);
  file.set(said, 8);
  return file;
};
const voice_latents = { dtype: 'F32', shape: [2, 32], data_offsets: [0, 256] };

test('a file says how its voice sounds best', () => {
  const __metadata__ = {
    name: 'Test',
    accent: 'en-US',
    temperature: '0.3',
    low_cut_hz: '62',
    low_cut_order: '3',
    low_shelf_hz: '135',
    low_shelf_db: '-3',
    pause_comma: '0.25',
    pause_comma_most: '0.40',
    pause_stop: '0.75',
  };
  expect(readOwnVoice(fileWith({ __metadata__, voice_latents }), 'x.safetensors')).toEqual({
    name: 'Test',
    accent: 'American',
    temperature: 0.3,
    lowCut: { hertz: 62, order: 3 },
    lowShelf: { hertz: 135, decibels: -3 },
    pauses: { comma: [0.25, 0.4], stop: [0.75] },
  });
  expect(finishOf(readOwnVoice(fileWith({ __metadata__, voice_latents }), 'x'))).toEqual([
    62, 3, 135, -3, 0.25, 0.4, 0.75, 0,
  ]);
  const plain = readOwnVoice(fileWith({ voice_latents }), 'en-own-old_friend.safetensors');
  expect(plain).toEqual({ name: 'Old friend', accent: 'British' });
  expect(finishOf(plain)).toEqual([]);
  expect(presetOf({ id: 'own-1', accent: plain.accent })).toBe('en-gb-own-1');
});

test('what isn’t a voice for Pokka is refused', () => {
  const read = (bytes: Uint8Array) => () => readOwnVoice(bytes, 'x');
  expect(read(new TextEncoder().encode('Just a text, and no voice.'))).toThrow('isn’t a voice file');
  expect(read(new Uint8Array(3))).toThrow('isn’t a voice file');
  expect(read(fileWith({ weights: voice_latents }))).toThrow('no voice for Pokka');
  expect(read(fileWith({ voice_latents }, 100))).toThrow('broken');
  expect(read(new Uint8Array(2_000_000))).toThrow('too large');
});

test('the voices that come with the app say what they need in their files', () => {
  const inApp = (name: string) =>
    readOwnVoice(new Uint8Array(readFileSync(`${__dirname}/../assets/voices/pokka/${name}.bin`)), name);
  expect(finishOf(inApp('reaper-dramatic'))).toHaveLength(8);
  for (const name of ['narrator', 'reaper', 'fr-m1', 'fr-m2', 'fr-m3'])
    expect(finishOf(inApp(name))).toEqual([]);
});

test('the voice to start with is there, and isn’t a French one', () => {
  expect(firstSpeaker).toMatchObject({ id: 'reaper-dramatic', from: 'pokka' });
  expect(isFrench(firstSpeaker)).toBe(false);
  expect(presets[firstSpeaker.id]).toBeDefined();
});
