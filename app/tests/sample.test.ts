/** Samples of voices: one at a time, and the same key stops it. */
import { stopSample, turnSample } from '@/voice/sample';

const mockDone: string[] = [];
let mockEnd = () => {};
jest.mock('expo-audio', () => ({
  createAudioPlayer: () => {
    mockDone.push('open');
    return {
      pause: () => mockDone.push('pause'),
      play: () => mockDone.push('play'),
      replace: (sample: number) => mockDone.push(`put ${sample}`),
      addListener: (_: string, tell: (status: { didJustFinish: boolean }) => void) => {
        mockEnd = () => tell({ didJustFinish: true });
      },
    };
  },
}));

const since = () => mockDone.splice(0).join(', ');

test('another sample takes the place of the one that is heard', () => {
  turnSample(1);
  expect(since()).toBe('open, pause, put 1, play');
  turnSample(2);
  expect(since()).toBe('pause, put 2, play');
  turnSample(2);
  expect(since()).toBe('pause');
  turnSample(2);
  expect(since()).toBe('pause, put 2, play');
  mockEnd();
  stopSample();
  expect(since()).toBe('');
  turnSample(2);
  expect(since()).toBe('pause, put 2, play');
});
