/** The PC's voices when the phone leaves the house: the PC is found at its other address, and the line is still said. */
jest.mock('expo/fetch', () => ({ fetch: jest.fn() }));
import { fetch } from 'expo/fetch';
import { isFar, Pc, PcGone, pcLinkIn } from '@/voice/pc';

const link = { at: ['192.168.1.20', '100.101.1.2'], port: 8765, key: 'a-key-for-this-test' };
let there: string[] = [];
let asked: string[] = [];

/** One piece of sound and the end, the way the PC sends them. */
const line = new Uint8Array([83, 2, 0, 0, 0, 1, 0, 69, 2, 0, 0, 0, 123, 125]);
beforeEach(() => {
  asked = [];
  (fetch as unknown as jest.Mock).mockImplementation(async (url: string) => {
    asked.push(url);
    const { hostname, pathname } = new URL(url);
    if (!there.includes(hostname)) throw new Error('No way there');
    if (pathname === '/voices') return { status: 200, ok: true, json: async () => ({ voices: [] }) };
    const pieces = [line];
    const read = async () => ({ done: pieces.length === 0, value: pieces.shift() });
    return { status: 200, ok: true, body: { getReader: () => ({ read }) } };
  });
});

const say = async (pc: Pc) => {
  let count = 0;
  for await (const _ of pc.say('Hello.', 'a/b', new AbortController().signal)) count++;
  return count;
};

test('only the addresses of Tailscale are far', () => {
  expect(['100.64.0.1', '100.101.1.2', '100.127.9.9'].every(isFar)).toBe(true);
  expect(['100.63.0.1', '100.128.0.1', '192.168.1.2', 'pc.local', '10.100.64.1'].some(isFar)).toBe(false);
  expect(pcLinkIn('altervox://pc?at=192.168.1.20,100.101.1.2&port=8765&key=a-key-for-this-test')).toEqual(
    link,
  );
});

test('a line goes on over the other address when the phone leaves the house', async () => {
  const pc = new Pc(link);
  there = ['192.168.1.20'];
  expect(await say(pc)).toBeGreaterThan(0);
  there = ['100.101.1.2'];
  expect(await say(pc)).toBeGreaterThan(0);
  expect(asked.at(-1)).toBe('http://100.101.1.2:8765/say');
});

test('looking for the PC again forgets the address at home', async () => {
  const pc = new Pc(link);
  there = ['192.168.1.20'];
  await pc.hello();
  there = ['100.101.1.2'];
  await pc.hello();
  asked = [];
  await say(pc);
  expect(asked).toEqual(['http://100.101.1.2:8765/say']);
});

test('a PC that is off is gone', async () => {
  there = [];
  await expect(say(new Pc(link))).rejects.toBeInstanceOf(PcGone);
});
