/** The player for browsers. The iPhone's is in modules/stream-player. */

import { bytesPerSecond, sampleRate, type Player, type PlayerPlace } from './player.types';

type Piece = { line: number; from: number; at: number; length: number; node: AudioBufferSourceNode };

let context: AudioContext | null = null;
let pieces: Piece[] = [];
let end = 0;
let speed = 1;
const moved = new Set<() => void>();

export const player: Player = {
  clear() {
    for (const { node } of pieces) {
      node.onended = null;
      node.stop();
    }
    pieces = [];
    end = 0;
  },
  add(line, samples, from) {
    context ??= new AudioContext();
    // A browser keeps quiet until the page is touched.
    if (context.state === 'suspended') void context.resume();
    const count = Math.floor(samples.length / 2);
    if (count === 0) return;
    const view = new DataView(samples.buffer, samples.byteOffset, count * 2);
    const buffer = context.createBuffer(1, count, sampleRate);
    const channel = buffer.getChannelData(0);
    for (let at = 0; at < count; at++) channel[at] = view.getInt16(at * 2, true) / 32768;
    const node = context.createBufferSource();
    node.buffer = buffer;
    node.playbackRate.value = speed;
    node.connect(context.destination);
    const at = Math.max(end, context.currentTime + 0.03);
    const length = samples.length / bytesPerSecond;
    node.start(at);
    node.onended = () => moved.forEach((tell) => tell());
    end = at + length / speed;
    // Old ones are kept only for a moment, for the question where it is.
    pieces = [
      ...pieces.filter((one) => one.at + one.length / speed > context!.currentTime - 1),
      { line, from, at, length, node },
    ];
  },
  setSpeed(times) {
    if (times === speed) return true;
    speed = times;
    return false;
  },
  place(): PlayerPlace | null {
    if (!context || pieces.length === 0) return null;
    const now = context.currentTime - (context.outputLatency || 0);
    const piece = pieces.findLast(({ at }) => at <= now);
    if (!piece) return null;
    const into = Math.min(piece.length, (now - piece.at) * speed);
    return { line: piece.line, seconds: piece.from + into, isDry: now >= end };
  },
  onMoved(listener) {
    moved.add(listener);
    return () => moved.delete(listener);
  },
  onLost: () => () => undefined,
};
