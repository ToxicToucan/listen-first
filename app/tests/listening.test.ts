/** Listening from one line to the next, with a clock that the test turns. */
import { linesOf, paragraphsOf, type Line } from '@/domain/text';
import { Narrator } from '@/voice/narrator';
import type { VoiceSource } from '@/voice/source';

jest.mock('@/voice/phone', () => ({ hushPhone: () => Promise.resolve(), sayOnPhone: () => undefined }));
jest.mock('@/voice/lock-screen', () => ({ lockScreen: null }));
/** Plays what it gets as fast as the clock runs. */
const mockHeard: { line: number; from: number; to: number }[] = [];
jest.mock('@/voice/player', () => {
  let row: { line: number; from: number; seconds: number }[] = [];
  let start = 0;
  const place = () => {
    if (row.length === 0) return null;
    let at = (Date.now() - start) / 1000;
    for (const { line, from, seconds } of row) {
      if (at < seconds) return { line, seconds: from + at, isDry: false };
      at -= seconds;
    }
    const last = row.at(-1)!;
    return { line: last.line, seconds: last.from + last.seconds, isDry: true };
  };
  return {
    player: {
      onMoved: () => undefined,
      onLost: () => undefined,
      add: (line: number, sound: Uint8Array, from: number) => {
        // Sound that comes late starts when it comes.
        const isDry = place()?.isDry ?? true;
        if (isDry) start = Date.now() - row.reduce((sum, { seconds }) => sum + seconds, 0) * 1000;
        row.push({ line, from, seconds: sound.length / 48_000 });
        mockHeard.push({ line, from, to: from + sound.length / 48_000 });
      },
      clear: () => (row = []),
      place,
      setSpeed: () => true,
    },
  };
});

/** Says each word in half a second. */
const said: string[] = [];
const steady: VoiceSource = {
  async *say(text) {
    said.push(text);
    const words = [...text.matchAll(/\S+/g)];
    yield {
      words: words.map(({ index, 0: word }, at) => [index, index + word.length, at / 2, at / 2 + 0.5]),
    } as never;
    yield { sound: new Uint8Array(words.length * 24_000) };
  },
  prepare: () => Promise.resolve(),
};
const linesIn = (text: string, id = 'a') =>
  linesOf(paragraphsOf(text), id).map((line): Line => ({ ...line, rest: 0 }));
const start = (lines: Line[]) => {
  said.length = 0;
  mockHeard.length = 0;
  const narrator = new Narrator();
  narrator.choose({ voices: [{ source: steady, voice: '' }], phoneVoice: null });
  narrator.open(lines, 'Test');
  return narrator;
};
const pass = (seconds: number) => jest.advanceTimersByTimeAsync(seconds * 1000);
const wordAt = ({ now }: Narrator, lines: Line[]) => {
  const { from, to } = lines[now.line].words[now.word];
  return lines[now.line].text.slice(from, to);
};

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

test('a sentence that goes on overleaf is said to its end, also when it was prepared already', async () => {
  const before = linesIn('It was late. The dog ran');
  const after = linesIn('It was late. The dog ran home before the rain. Then it slept.');
  const narrator = start(before);
  narrator.extend(before, true);
  narrator.play();
  await pass(0.6);
  expect(said).toContain('The dog ran');
  narrator.extend(after);
  await pass(0.2);
  expect(narrator.now.line).toBe(0);
  await pass(1.5);
  expect(wordAt(narrator, after)).toBe('dog');
  await pass(8);
  expect(said).toContain('The dog ran home before the rain.');
  expect(said).toContain('Then it slept.');
  expect(narrator.now.status).toBe('finished');
});

test('it waits for a slow page, and goes on where the sentence stopped', async () => {
  const before = linesIn('The dog ran');
  const after = linesIn('The dog ran home. Then it slept.');
  const narrator = start(before);
  narrator.extend(before, true);
  narrator.play();
  await pass(5);
  expect(narrator.now).toMatchObject({ status: 'playing', isWaiting: true });
  narrator.extend(after, true);
  await pass(0.2);
  expect(wordAt(narrator, after)).toBe('home.');
  await pass(1);
  expect(narrator.now.line).toBe(1);
  await pass(5);
  expect(narrator.now.status).toBe('playing');
  narrator.extend(after);
  expect(narrator.now.status).toBe('finished');
});

test('the sleep timer lets the sentence end, and keeps the place', async () => {
  const lines = linesIn('One two three four. Five six seven eight. Nine ten.');
  const narrator = start(lines);
  narrator.play();
  narrator.setSleep({ until: Date.now() + 1000 });
  await pass(1.8);
  expect(narrator.now.status).toBe('playing');
  await pass(1);
  expect(narrator.now).toMatchObject({ status: 'paused', line: 1, word: 0, sleep: null });
});

test('it can stop at the end of a section', async () => {
  const lines = [...linesIn('One two. Three four.', 'a'), ...linesIn('Five six.', 'b')];
  const narrator = start(lines);
  narrator.setSleep('part');
  narrator.play();
  await pass(9);
  expect(narrator.now).toMatchObject({ status: 'paused', line: 2, sleep: null });
  narrator.play();
  await pass(3);
  expect(narrator.now.status).toBe('finished');
});

test('a long skip lands on a sentence, and a short one on a word', async () => {
  const text = 'one two three four five six seven eight nine ten eleven twelve.';
  const lines = linesIn(`A${text} B${text} C${text} D${text}`);
  const narrator = start(lines);
  narrator.play();
  await pass(2.2);
  narrator.skip(5);
  expect(narrator.now).toMatchObject({ line: 1 });
  expect(narrator.now.word).toBeGreaterThan(0);
  narrator.skip(10);
  expect(narrator.now).toMatchObject({ line: 2, word: 0 });
  await pass(3);
  narrator.skip(-10);
  expect(narrator.now.word).toBe(0);
  expect(narrator.now.line).toBeLessThan(2);
  narrator.playFrom(3);
  narrator.skip(-15);
  expect(narrator.now.line).toBeLessThan(3);
});

test('after a long break the sentence starts again', async () => {
  const lines = linesIn('One two three four five six. Seven.');
  const narrator = start(lines);
  narrator.play();
  await pass(1.6);
  narrator.pause();
  const { word } = narrator.now;
  expect(word).toBe(3);
  await pass(20);
  narrator.play();
  expect(narrator.now.word).toBe(3);
  narrator.pause();
  await pass(300);
  narrator.play();
  expect(narrator.now.word).toBe(0);
});

test('it learns how fast a voice talks, for the time that is left', async () => {
  const lines = linesIn(Array.from({ length: 60 }, () => 'One two three four five six seven.').join(' '));
  const narrator = start(lines);
  const guess = narrator.times().all;
  narrator.play();
  await pass(60);
  const { done, all } = narrator.times();
  expect(Math.abs(done - 60)).toBeLessThan(8);
  expect(Math.abs(all - 210)).toBeLessThan(Math.abs(guess - 210));
});
