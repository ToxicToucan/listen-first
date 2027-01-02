import { linesIn } from '@/domain/text';
import { Narrator, type Command } from '@/voice/narrator';
import type { VoiceSource } from '@/voice/source';

const mockLock: string[] = [];
let mockCommand: (event: { command: string }) => void = () => undefined;
jest.mock('@/voice/lock-screen', () => {
  const noted = (name: string) => (title?: string) => {
    mockLock.push(typeof title === 'string' ? `${name} ${title}` : name);
    return Promise.resolve();
  };
  return {
    lockScreen: {
      playing: noted('playing'),
      paused: noted('paused'),
      moved: noted('moved'),
      stopped: noted('stopped'),
      addListener: (_: string, listener: typeof mockCommand) => (mockCommand = listener),
    },
  };
});
/** The phone's voice, which has no sound of its own to put a pause in. */
const mockSaid: { text: string; at: number }[] = [];
jest.mock('@/voice/phone', () => ({
  hushPhone: () => Promise.resolve(),
  sayOnPhone: (text: string, _voice: null, _speed: number, { onDone }: { onDone: () => void }) => {
    mockSaid.push({ text, at: Date.now() });
    setTimeout(onDone, 1);
  },
}));
jest.mock('@/voice/player', () => ({
  player: {
    onMoved: () => undefined,
    onLost: () => undefined,
    add: () => undefined,
    clear: () => undefined,
    place: () => null,
    setSpeed: () => true,
  },
}));
const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time));

test('what goes on with the phone locked has the lock screen, keeps its pauses, and gives it back', async () => {
  const narrator = new Narrator();
  narrator.choose({ voices: [] as { source: VoiceSource; voice: string }[], phoneVoice: null });
  narrator.open(linesIn('What is read.', 'en', 'read'), 'A text');
  const [ask, answer] = [linesIn('The wind.', 'en', 'a')[0], linesIn('Le vent.', 'fr', 'b')[0]];
  const commands: Command[] = [];
  narrator.previewFrom('asked', 0, (at) => [{ ...ask, rest: 0.3 }, answer][at] ?? null, {
    handsFree: {
      title: 'Say it first',
      times: (line) => ({ done: line, all: 2 }),
      onCommand: (command) => commands.push(command),
    },
  });
  await wait(150);
  expect(mockSaid.map(({ text }) => text)).toEqual(['The wind.']);
  expect(narrator.now).toMatchObject({ sample: 'asked', sampleLine: 0, isSampleQuiet: true });
  await wait(400);
  expect(mockSaid.map(({ text }) => text)).toEqual(['The wind.', 'Le vent.']);
  expect(mockSaid[1].at - mockSaid[0].at).toBeGreaterThanOrEqual(295);
  expect(mockLock[0]).toBe('playing Say it first');
  expect(mockLock.at(-1)).toBe('paused Say it first');

  // The keys there belong to it, also while it is paused.
  mockCommand({ command: 'toggle' });
  mockCommand({ command: 'forward' });
  expect(commands).toEqual(['play', 'forward']);
  expect(narrator.now.status).toBe('idle');

  narrator.letGo();
  expect(mockLock.at(-1)).toBe('stopped');
  mockCommand({ command: 'play' });
  expect(commands).toHaveLength(2);
  expect(narrator.now.status).toBe('playing');
  expect(mockLock.at(-1)).toBe('playing A text');
  narrator.close();
});
