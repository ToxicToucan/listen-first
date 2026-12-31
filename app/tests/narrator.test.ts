import { linesOf, paragraphsOf } from '@/domain/text';
import { Narrator } from '@/voice/narrator';
import { CantSay, type VoiceSource } from '@/voice/source';

const mockSaid: string[] = [];
jest.mock('@/voice/phone', () => ({
  hushPhone: () => Promise.resolve(),
  sayOnPhone: (text: string, _voice: null, _speed: number, { onDone }: { onDone: () => void }) => {
    mockSaid.push(`phone: ${text}`);
    setTimeout(onDone, 1);
  },
}));
jest.mock('@/voice/lock-screen', () => ({ lockScreen: null }));
/** Plays everything at once, so it is always at the end of what it was given. */
jest.mock('@/voice/player', () => {
  let place: { line: number; seconds: number; isDry: boolean } | null = null;
  return {
    player: {
      onMoved: () => undefined,
      onLost: () => undefined,
      add: (line: number, _sound: Uint8Array, from: number) => (place = { line, seconds: from, isDry: true }),
      clear: () => (place = null),
      place: () => place,
      setSpeed: () => true,
    },
  };
});

const voice = (say: (text: string) => void): VoiceSource => ({
  async *say(text) {
    say(text);
    yield { sound: new Uint8Array(480) };
  },
  prepare: () => Promise.resolve(),
});
const lines = linesOf(paragraphsOf('One here. Два тут. Three here.'), 'a');
const readAll = async (choices: VoiceSource[]) => {
  mockSaid.length = 0;
  const narrator = new Narrator();
  narrator.choose({ voices: choices.map((source) => ({ source, voice: '' })), phoneVoice: null });
  narrator.open(lines, 'Test');
  narrator.play();
  await new Promise((resolve) => setTimeout(resolve, 900));
  expect(narrator.now.status).toBe('finished');
  return mockSaid;
};
const good = (name: string) => voice((text) => mockSaid.push(`${name}: ${text}`));
const gone = () =>
  voice(() => {
    throw new Error('gone');
  });

test('the next voice goes on when the one that was picked is gone', async () => {
  expect(await readAll([gone(), good('kokoro')])).toEqual(lines.map(({ text }) => `kokoro: ${text}`));
  expect(await readAll([gone(), gone()])).toEqual(lines.map(({ text }) => `phone: ${text}`));
});

test('a line that a voice has no sounds for is said by the phone, and only that one', async () => {
  const english = voice((text) => {
    if (/[а-я]/i.test(text)) throw new CantSay();
    mockSaid.push(`kokoro: ${text}`);
  });
  const said = await readAll([english]);
  expect(said.filter((one) => one.startsWith('phone'))).toEqual(['phone: Два тут.']);
  expect(said.at(-1)).toBe('kokoro: Three here.');
});
