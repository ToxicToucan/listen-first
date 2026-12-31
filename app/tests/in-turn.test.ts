import { inTurn } from '@/voice/in-turn';
import type { Piece } from '@/voice/source';

test('says lines in the order they were asked for, also after one was dropped', async () => {
  const seen: string[] = [];
  const say = inTurn(async function* (text): AsyncGenerator<Piece> {
    for (const part of [1, 2]) {
      await new Promise((resolve) => setTimeout(resolve, 2));
      seen.push(`${text}${part}`);
      yield { words: [] };
    }
  });
  const hear = async (text: string, signal: AbortSignal, most = 9) => {
    let heard = 0;
    for await (const piece of say(text, '', signal)) if ('words' in piece && ++heard >= most) return;
  };
  const { signal } = new AbortController();
  await Promise.all([
    hear('a', signal, 1),
    hear('b', AbortSignal.abort()),
    hear('c', signal),
    hear('d', signal),
  ]);
  expect(seen).toEqual(['a1', 'c1', 'c2', 'd1', 'd2']);
});
