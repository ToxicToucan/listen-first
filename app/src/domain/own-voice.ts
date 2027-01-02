/** A voice of the player's own, from a small file. It is read and checked here, before any of it is kept. */

/** The least and the most seconds of silence after a comma and after a sentence. */
export type Pauses = { comma: Range; stop: Range };
export type Range = [least: number, most?: number];

export type OwnVoice = {
  id: string;
  name: string;
  accent: 'British' | 'American';
  /** How much it varies, from 0 to 1. */
  temperature?: number;
  /** Takes the rumble below this many hertz out. */
  lowCut?: { hertz: number; order: number };
  /** Turns what is below this many hertz down. */
  lowShelf?: { hertz: number; decibels: number };
  pauses?: Pauses;
};

/** Those made for Pokka are far smaller, and a whole model has the same ending. */
export const mostBytes = 1_000_000;
const headSize = 8;
/** Numbers for each moment of the voice. */
const width = 32;

export class NotAVoice extends Error {}

const isObject = (one: unknown): one is Record<string, unknown> => typeof one === 'object' && one !== null;

function headOf(bytes: Uint8Array): { head: Record<string, unknown>; rest: number } {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const size = bytes.length > headSize ? view.getUint32(0, true) : 0;
  if (size === 0 || view.getUint32(4, true) !== 0 || headSize + size > bytes.length)
    throw new NotAVoice('That isn’t a voice file.');
  try {
    const head: unknown = JSON.parse(new TextDecoder().decode(bytes.subarray(headSize, headSize + size)));
    if (isObject(head)) return { head, rest: bytes.length - headSize - size };
  } catch {
    // Said below.
  }
  throw new NotAVoice('That isn’t a voice file.');
}

/** What a voice file is and says about itself. What it doesn't say stays as Pokka does it. */
export function readOwnVoice(bytes: Uint8Array, fileName: string): Omit<OwnVoice, 'id'> {
  if (bytes.length > mostBytes) throw new NotAVoice('That file is too large for a voice.');
  const { head, rest } = headOf(bytes);
  const voice = head.voice_latents;
  if (!isObject(voice)) throw new NotAVoice('That file has no voice for Pokka in it.');
  const shape = Array.isArray(voice.shape) ? (voice.shape as unknown[]) : [];
  const [length] = shape;
  if (
    voice.dtype !== 'F32' ||
    shape.length !== 2 ||
    shape[1] !== width ||
    typeof length !== 'number' ||
    length < 1 ||
    length * width * 4 !== rest
  )
    throw new NotAVoice('That voice file is broken or for another version of Pokka.');

  const said = isObject(head.__metadata__) ? head.__metadata__ : {};
  const number = (name: string, least: number, most: number) => {
    const found = parseFloat(String(said[name] ?? ''));
    return Number.isFinite(found) ? Math.min(most, Math.max(least, found)) : undefined;
  };
  const hertz = number('low_cut_hz', 10, 1000);
  const shelf = number('low_shelf_hz', 10, 1000);
  const range = (name: string): Range => {
    const least = number(name, 0, 3) ?? 0;
    const most = number(`${name}_most`, 0, 3);
    return most ? [least, Math.max(least, most)] : [least];
  };
  const pauses = { comma: range('pause_comma'), stop: range('pause_stop') };
  const isPausing = [...pauses.comma, ...pauses.stop].some((one) => one && one > 0);
  const named = typeof said.name === 'string' ? said.name.trim() : '';
  return {
    name: (named || nameFrom(fileName)).slice(0, 40),
    accent: said.accent === 'en-US' ? 'American' : 'British',
    temperature: number('temperature', 0.05, 1),
    lowCut: hertz ? { hertz, order: Math.round(number('low_cut_order', 1, 8) ?? 2) } : undefined,
    lowShelf: shelf ? { hertz: shelf, decibels: number('low_shelf_db', -24, 0) ?? 0 } : undefined,
    pauses: isPausing ? pauses : undefined,
  };
}

/** "en-own-reaper.safetensors" is Reaper. */
function nameFrom(file: string) {
  const plain = file
    .replace(/\.[^.]*$/, '')
    .replace(/^en-(gb-|us-)?(own-)?/i, '')
    .replace(/[-_\s]+/g, ' ')
    .trim();
  return plain ? plain[0].toUpperCase() + plain.slice(1) : 'My voice';
}

/** What Pokka knows it by. It hears from the start of it how English is said. */
export const presetOf = ({ id, accent }: Pick<OwnVoice, 'id' | 'accent'>) =>
  `en-${accent === 'American' ? 'us' : 'gb'}-${id}`;
