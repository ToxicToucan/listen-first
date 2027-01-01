/**
 * Listens in random order: plays, pauses, skips, jumps, changes the voice and the speed, loses the sound. The
 * player here keeps time as the real one does, on a clock that the test turns. SEEDS=500 in front runs more.
 */

import { linesOf, paragraphsOf, type Line } from '@/domain/text';
import { Narrator, skipLengths, speeds } from '@/voice/narrator';
import { CantSay, nobody, type VoiceSource } from '@/voice/source';

type Piece = { line: number; from: number; start: number; length: number };
const mockRow = {
  pieces: [] as Piece[],
  end: 0,
  begun: 0,
  speed: 1,
  moved: [] as (() => void)[],
  lost: [] as (() => void)[],
  adds: 0,
};
jest.mock('@/voice/player', () => {
  const now = () => ((Date.now() - mockRow.begun) / 1000) * mockRow.speed;
  return {
    player: {
      onMoved: (tell: () => void) => mockRow.moved.push(tell),
      onLost: (tell: () => void) => mockRow.lost.push(tell),
      add(line: number, sound: Uint8Array, from: number) {
        if (mockRow.pieces.length === 0) [mockRow.begun, mockRow.end] = [Date.now(), 0];
        const start = Math.max(mockRow.end, now());
        mockRow.adds += 1;
        mockRow.pieces.push({ line, from, start, length: sound.length / 48_000 });
        mockRow.end = start + sound.length / 48_000;
      },
      clear() {
        mockRow.pieces = [];
      },
      setSpeed(speed: number) {
        const at = now();
        mockRow.speed = speed;
        mockRow.begun = Date.now() - (at / speed) * 1000;
        return true;
      },
      place() {
        const piece = mockRow.pieces.findLast(({ start }) => start <= now());
        if (!piece) return null;
        const into = Math.min(piece.length, now() - piece.start);
        return { line: piece.line, seconds: piece.from + into, isDry: now() >= mockRow.end };
      },
    },
  };
});
jest.mock('@/voice/lock-screen', () => ({ lockScreen: null }));
const mockPhone = { timers: [] as ReturnType<typeof setTimeout>[] };
jest.mock('@/voice/phone', () => ({
  hushPhone: () => {
    mockPhone.timers.forEach(clearTimeout);
    mockPhone.timers = [];
    return Promise.resolve();
  },
  sayOnPhone: (
    text: string,
    _voice: null,
    speed: number,
    on: { onStart: () => void; onWord: (at: number) => void; onDone: () => void },
  ) => {
    const words = [...text.matchAll(/\S+/g)].map(({ index }) => index);
    const later = (seconds: number, what: () => void) =>
      mockPhone.timers.push(setTimeout(what, (seconds * 1000) / speed));
    later(0.1, on.onStart);
    words.forEach((at) => later(0.1 + at / 15, () => on.onWord(at)));
    later(0.2 + text.length / 15, on.onDone);
  },
}));

const random = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const wait = (seconds: number) => new Promise<void>((resolve) => setTimeout(resolve, seconds * 1000));

/** Talks at 15 letters a second in pieces, sometimes slow, sometimes gone, and sometimes it never answers. */
function voice(next: () => number, kind: 'good' | 'moody' | 'mute'): VoiceSource {
  return {
    prepare: () => Promise.resolve(),
    async *say(text, _voice, signal) {
      if (kind === 'mute') await new Promise((resolve) => signal.addEventListener('abort', resolve));
      if (signal.aborted) return;
      await wait(next() * 0.3);
      const fate = kind === 'moody' ? next() : 1;
      if (fate < 0.05) throw new Error('gone');
      if (fate < 0.1) throw new CantSay();
      const words = [...text.matchAll(/\S+/g)];
      for (const [number, { index, 0: word }] of words.entries()) {
        yield { words: [[index, index + word.length, index / 15, (index + word.length) / 15]] };
        const until = words[number + 1]?.index ?? text.length;
        yield { sound: new Uint8Array(Math.round(((until - index) / 15) * 24_000) * 2) };
        if (next() < 0.2) await wait(next() * 0.2);
        if (fate < 0.15 && number === 2) throw new Error('broke off');
        if (signal.aborted) return;
      }
    },
  };
}

const text =
  'Nobody calls it a lighthouse. It is the lamp. Voilà la deuxième, avec un chat. Oh no.\n\n***\n\n' +
  'She counts the turns out loud, because she forgot the year. Et voici la dernière phrase de la page. The end';

async function listen(seed: number) {
  const next = random(seed);
  const pick = <T>(list: readonly T[]) => list[Math.floor(next() * list.length)];
  const lines: Line[] = linesOf(paragraphsOf(text), 'a');
  Object.assign(mockRow, { pieces: [], moved: [], lost: [], speed: 1 });
  const narrator = new Narrator();
  const choices = [
    {
      voices: [{ source: voice(next, 'good'), voice: 'a' }],
      french: { source: voice(next, 'good'), voice: 'f' },
    },
    {
      voices: [
        { source: voice(next, 'moody'), voice: 'b' },
        { source: voice(next, 'good'), voice: 'c' },
      ],
    },
    {
      voices: [{ source: voice(next, 'moody'), voice: 'd' }],
      french: { source: voice(next, 'moody'), voice: 'g' },
    },
    {
      voices: [
        { source: voice(next, 'mute'), voice: 'h' },
        { source: voice(next, 'good'), voice: 'i' },
      ],
    },
    { voices: [{ source: nobody, voice: '' }], french: { source: voice(next, 'good'), voice: 'f' } },
    { voices: [] },
  ].map((one) => ({ phoneVoice: null, french: null, ...one }));
  narrator.choose(pick(choices));
  narrator.open(lines, 'Test');

  const log: string[] = [];
  const acts: Record<string, () => void> = {
    play: () => narrator.play(),
    pause: () => narrator.pause(),
    jump: () => {
      const line = Math.floor(next() * lines.length);
      narrator.playFrom(line, Math.floor(next() * lines[line].words.length));
    },
    skip: () => narrator.skip(pick([-1, 1]) * pick(skipLengths)),
    speed: () => narrator.setSpeed(pick(speeds)),
    choose: () => narrator.choose(pick(choices)),
    'PC is back': () => narrator.choose(pick(choices), true),
    lost: () => {
      mockRow.pieces = [];
      mockRow.lost.forEach((tell) => tell());
    },
    wake: () => narrator.wake(),
    moved: () => mockRow.moved.forEach((tell) => tell()),
    practice: () => narrator.setPractice({ times: pick([1, 2]), hasGap: next() < 0.5 }),
    preview: () => narrator.preview(lines.slice(0, 2)),
    hush: () => narrator.hush(),
    more: () => narrator.extend([...lines], false),
  };
  const check = () => {
    const { line, word, status } = narrator.now;
    expect(line).toBeGreaterThanOrEqual(0);
    expect(line).toBeLessThan(lines.length);
    expect(word).toBeGreaterThanOrEqual(0);
    expect(word).toBeLessThan(Math.max(1, lines[line].words.length));
    expect(['idle', 'playing', 'paused', 'finished']).toContain(status);
  };
  try {
    for (let step = 0; step < 40; step++) {
      const name = pick(Object.keys(acts));
      log.push(name);
      acts[name]();
      check();
      await jest.advanceTimersByTimeAsync(next() < 0.3 ? 0 : next() * 2500);
      check();
      if (narrator.now.status === 'paused' && narrator.now.sample === null) {
        const { line, word } = narrator.now;
        await jest.advanceTimersByTimeAsync(300);
        expect(narrator.now).toMatchObject({ line, word, status: 'paused' });
      }
    }
    // What is said by itself always ends, also when its voice never answers.
    narrator.preview(lines.slice(0, 2));
    await jest.advanceTimersByTimeAsync(90_000);
    expect(narrator.now.sample).toBe(null);
    // Left alone, it reads on to the end, never backwards, and never stands still for long.
    log.push('to the end');
    narrator.setPractice({ times: 1, hasGap: false });
    narrator.playFrom(0);
    let [far, still] = [-1, 0];
    while (narrator.now.status === 'playing') {
      await jest.advanceTimersByTimeAsync(250);
      check();
      const at = narrator.now.line * 1000 + narrator.now.word;
      if (narrator.now.status === 'playing') expect(at).toBeGreaterThanOrEqual(far);
      still = at === far ? still + 0.25 : 0;
      far = Math.max(far, at);
      expect(still).toBeLessThan(40);
    }
    expect(narrator.now.status).toBe('finished');
    const { adds } = mockRow;
    await jest.advanceTimersByTimeAsync(3000);
    expect(mockRow.adds).toBe(adds);
  } catch (error) {
    throw new Error(`seed ${seed}: ${log.join(', ')}\nat ${JSON.stringify(narrator.now)}`, { cause: error });
  } finally {
    narrator.close();
    jest.clearAllTimers();
  }
}

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

/** One voice that can be switched off and on, as the PC is, and how it is heard when it comes back. */
async function goesBack(others: { source: VoiceSource; voice: string }[]) {
  Object.assign(mockRow, { pieces: [], moved: [], lost: [], speed: 1 });
  const next = random(1);
  const usual = voice(next, 'good');
  const pc = { isOn: true, said: [] as string[] };
  const source: VoiceSource = {
    prepare: () => Promise.resolve(),
    async *say(line, name, signal) {
      if (!pc.isOn) throw new Error('gone');
      pc.said.push(line);
      yield* usual.say(line, name, signal);
    },
  };
  const lines = linesOf(
    paragraphsOf(Array.from({ length: 60 }, (_, at) => `This is line ${at} of it.`).join('\n\n')),
    'a',
  );
  const narrator = new Narrator();
  const choice = { voices: [{ source, voice: 'pc' }, ...others], phoneVoice: null, french: null };
  narrator.choose(choice);
  narrator.open(lines, 'Test');
  narrator.play();
  const heard: number[] = [];
  const on = async (seconds: number) => {
    for (let at = 0; at < seconds; at += 0.1) {
      await jest.advanceTimersByTimeAsync(100);
      if (heard.at(-1) !== narrator.now.line) heard.push(narrator.now.line);
    }
  };
  await on(5);
  pc.isOn = false;
  await on(12);
  expect(narrator.now.isStandIn).toBe(true);
  pc.isOn = true;
  await on(25);
  expect(narrator.now.isStandIn).toBe(false);
  const { length } = pc.said;
  await on(8);
  expect(pc.said.length).toBeGreaterThan(length);
  // Every line was heard, in order.
  expect(heard).toEqual(heard.map((_, at) => at));

  // One that was gone from the start comes in the same way.
  narrator.choose({ ...choice, voices: others });
  await on(3);
  pc.said = [];
  narrator.choose(choice, true);
  await on(12);
  expect(narrator.now.isStandIn).toBe(false);
  expect(pc.said.length).toBeGreaterThan(1);
  expect(heard).toEqual(heard.map((_, at) => at));
  narrator.close();
  jest.clearAllTimers();
}
test('the voice that was picked goes on when it is back, and no line is lost', async () => {
  await goesBack([{ source: voice(random(2), 'good'), voice: 'b' }]);
  await goesBack([]);
});

const first = Number(process.env.SEED ?? 1);
test('nothing that is tapped makes it get stuck or lose its place', async () => {
  const problems: string[] = [];
  for (let seed = first; seed < first + Number(process.env.SEEDS ?? 25); seed++) {
    await listen(seed).catch((error: Error) =>
      problems.push(`${error.message}\n${String((error.cause as Error)?.message ?? '').slice(0, 300)}`),
    );
    if (problems.length > 4) break;
  }
  expect(problems.join('\n\n')).toBe('');
}, 600_000);
