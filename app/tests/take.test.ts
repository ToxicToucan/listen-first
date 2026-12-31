import { linesOf, paragraphsOf } from '@/domain/text';
import type { VoiceSource, WordTime } from '@/voice/source';
import { Take } from '@/voice/take';

test('a word goes to its exact time once the voice knows it', async () => {
  const [line] = linesOf(paragraphsOf('one two $3.50 four'), 'a');
  // The third is said in several words, and only the first of them counts.
  const at = (from: number[]): WordTime[] =>
    [0, 4, 8, 10, 18].map((start, number) => [start, start + 1, from[number], from[number] + 0.1]);
  const source: VoiceSource = {
    async *say() {
      yield { words: at([0, 0.5, 1, 1.2, 1.4]).slice(0, 3) };
      yield { sound: new Uint8Array(48_000 * 4) };
      yield { words: at([0, 0.7, 1.5, 1.8, 2.5]) };
    },
    prepare: () => Promise.resolve(),
  };
  await new Promise<void>((resolve) => {
    const take: Take = new Take(source, '', line, () => {
      if (!take.isDone) return void expect(take.wordAt(0.6)).toBe(1);
      expect([0.6, 0.8, 1.9].map(take.wordAt)).toEqual([0, 1, 2]);
      resolve();
    });
  });
});
