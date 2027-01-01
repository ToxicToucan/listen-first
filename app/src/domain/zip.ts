/** Opens single files of a large ZIP without reading the rest, so a deck of 150 MB needs hardly any memory. */

import { inflateSync } from 'fflate';
import { decompress } from 'fzstd';

/** Reads so many bytes from there on. */
export type Read = (from: number, length: number) => Promise<Uint8Array>;
export type Entry = { at: number; size: number; isPacked: boolean };

const endSize = 22;
const longestNote = 65_535;
const viewOf = (bytes: Uint8Array) => new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

/** The list at the end of a ZIP says where each file is. */
export async function entriesIn(read: Read, size: number): Promise<Map<string, Entry>> {
  const tail = await read(Math.max(0, size - endSize - longestNote), Math.min(size, endSize + longestNote));
  const view = viewOf(tail);
  let end = tail.length - endSize;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error('not a zip');
  const list = await read(view.getUint32(end + 16, true), view.getUint32(end + 12, true));
  const row = viewOf(list);
  const names = new TextDecoder();
  const found = new Map<string, Entry>();
  for (let at = 0; at + 46 <= list.length && row.getUint32(at, true) === 0x02014b50;) {
    const [name, extra, note] = [28, 30, 32].map((place) => row.getUint16(at + place, true));
    found.set(names.decode(list.subarray(at + 46, at + 46 + name)), {
      at: row.getUint32(at + 42, true),
      size: row.getUint32(at + 20, true),
      isPacked: row.getUint16(at + 10, true) === 8,
    });
    at += 46 + name + extra + note;
  }
  return found;
}

/** One file. Newer decks pack each file once more by themselves, which its first bytes tell. */
export async function entryIn(read: Read, { at, size, isPacked }: Entry): Promise<Uint8Array> {
  const head = viewOf(await read(at, 30));
  const data = await read(at + 30 + head.getUint16(26, true) + head.getUint16(28, true), size);
  const bytes = isPacked ? inflateSync(data) : data;
  const isPackedAgain = bytes.length > 4 && viewOf(bytes).getUint32(0, true) === 0xfd2fb528;
  return isPackedAgain ? decompress(bytes) : bytes;
}
