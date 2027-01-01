import { linesIn, linesOf, paragraphsOf } from '@/domain/text';
import { Narrator } from '@/voice/narrator';
import { CantSay, nobody, type VoiceSource } from '@/voice/source';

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

describe('a text with French in it', () => {
  const mixed = linesOf(
    paragraphsOf('This is the first one. Voilà la deuxième, avec un chat. And the third is here.'),
    'b',
  );
  const read = async (choice: Parameters<Narrator['choose']>[0]) => {
    mockSaid.length = 0;
    const narrator = new Narrator();
    narrator.choose(choice);
    narrator.open(mixed, 'Test');
    narrator.play();
    await new Promise((resolve) => setTimeout(resolve, 900));
    expect(narrator.now.status).toBe('finished');
    return mockSaid.map((one) => one.split(':')[0]);
  };
  const emma = { source: good('emma'), voice: 'emma' };
  const sylvie = { source: good('sylvie'), voice: 'sylvie' };

  test('gets the French voice for it, and only for it', async () => {
    expect(await read({ voices: [emma], phoneVoice: null, french: sylvie })).toEqual([
      'emma',
      'sylvie',
      'emma',
    ]);
  });
  test('gets the iPhone’s French without one', async () => {
    const said = await read({ voices: [emma], phoneVoice: null });
    expect(said.filter((one) => one === 'phone')).toHaveLength(1);
    expect(said.at(-1)).toBe('emma');
  });
  test('keeps the iPhone’s own voice for English', async () => {
    expect(
      await read({ voices: [{ source: nobody, voice: '' }], phoneVoice: null, french: sylvie }),
    ).toContain('sylvie');
    expect(mockSaid.filter((one) => one.startsWith('phone'))).toHaveLength(2);
  });
  test('goes on in English when the French voice fails', async () => {
    const said = await read({ voices: [emma], phoneVoice: null, french: { source: gone(), voice: 'x' } });
    expect(said.filter((one) => one === 'phone')).toHaveLength(1);
    expect(said.at(-1)).toBe('emma');
  });
});

test('the iPhone’s voice repeats only the French', async () => {
  mockSaid.length = 0;
  const narrator = new Narrator();
  narrator.setPractice({ times: 2, hasGap: false });
  narrator.open(
    linesOf(paragraphsOf('This is the first one. Voilà la deuxième, avec un chat.'), 'c'),
    'Test',
  );
  narrator.play();
  await new Promise((resolve) => setTimeout(resolve, 1500));
  expect(narrator.now.status).toBe('finished');
  expect(mockSaid).toEqual([
    'phone: This is the first one.',
    'phone: Voilà la deuxième, avec un chat.',
    'phone: Voilà la deuxième, avec un chat.',
  ]);
});

test('something said by itself tells its word, goes through all its lines, and ends', async () => {
  mockSaid.length = 0;
  const narrator = new Narrator();
  narrator.choose({ voices: [{ source: good('kokoro'), voice: '' }], phoneVoice: null });
  narrator.open(lines, 'Test');
  const sample = linesIn('First thing. Second thing.', 'en', 'en');
  narrator.preview(sample);
  expect(narrator.now).toMatchObject({ sample: 'en.0', sampleLine: 0 });
  await new Promise((resolve) => setTimeout(resolve, 400));
  expect(mockSaid.filter((one) => /thing/.test(one))).toEqual([
    'kokoro: First thing.',
    'kokoro: Second thing.',
  ]);
  expect(narrator.now).toMatchObject({ sample: null, line: 0, status: 'idle' });

  // Without a French voice the phone says it.
  narrator.preview(linesIn('Une chose. Une autre.', 'fr', 'fr'));
  await new Promise((resolve) => setTimeout(resolve, 400));
  expect(mockSaid.slice(-2)).toEqual(['phone: Une chose.', 'phone: Une autre.']);
  narrator.preview(sample);
  narrator.hush();
  expect(narrator.now.sample).toBe(null);
});

test('says lines that only come while it talks, and waits for them', async () => {
  const narrator = new Narrator();
  narrator.choose({ voices: [{ source: good('kokoro'), voice: '' }], phoneVoice: null });
  const [one, two] = linesIn('Early line. Late line.', 'en', 'en');
  for (const language of ['en', 'fr'] as const) {
    let isThere = false;
    mockSaid.length = 0;
    const lines = [one, two].map((line) => ({ ...line, language }));
    narrator.previewFrom('whole', 3, (at) =>
      at === 3 ? lines[0] : at === 4 ? (isThere ? lines[1] : undefined) : null,
    );
    await new Promise((resolve) => setTimeout(resolve, 500));
    expect(mockSaid).toHaveLength(1);
    expect(narrator.now.sample).toBe('whole');
    isThere = true;
    await new Promise((resolve) => setTimeout(resolve, 800));
    expect(mockSaid.map((said) => said.split(': ')[1])).toEqual(['Early line.', 'Late line.']);
    expect(narrator.now.sample).toBe(null);
  }
});
