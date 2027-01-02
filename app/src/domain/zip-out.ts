/** Writes a ZIP bit by bit, so a library of any size never has to be in memory. Nothing is packed: pictures and PDFs are already. */

const table = new Uint32Array(256).map((_, at) => {
  let value = at;
  for (let bit = 0; bit < 8; bit++) value = value & 1 ? (value >>> 1) ^ 0xedb88320 : value >>> 1;
  return value;
});
/** A number that changes when a single byte does. Goes on from the one of the bytes before. */
export function sumOf(bytes: Uint8Array, before = 0): number {
  let sum = ~before;
  for (let at = 0; at < bytes.length; at++) sum = table[(sum ^ bytes[at]) & 255] ^ (sum >>> 8);
  return ~sum >>> 0;
}

export type Written = { name: string; at: number; size: number; sum: number };

/** A ZIP of the plain kind has room for this much. */
export const mostInZip = { bytes: 0xffffffff, files: 0xffff };
/** Any day will do, and a ZIP has to have one: 1 January 2027. */
const day = ((2027 - 1980) << 9) | (1 << 5) | 1;
/** Says that the names are in UTF-8. */
const utf8 = 0x0800;

function fields(length: number, all: [at: number, size: 2 | 4, value: number][], name = ''): Uint8Array {
  const letters = new TextEncoder().encode(name);
  const bytes = new Uint8Array(length + letters.length);
  const view = new DataView(bytes.buffer);
  for (const [at, size, value] of all)
    if (size === 2) view.setUint16(at, value, true);
    else view.setUint32(at, value, true);
  bytes.set(letters, length);
  return bytes;
}
const lengthOf = (name: string) => new TextEncoder().encode(name).length;

/** Stands before each file. Its size and sum are known only afterwards, so it is written twice. */
export const headOf = ({ name, size, sum }: Written): Uint8Array =>
  fields(
    30,
    [
      [0, 4, 0x04034b50],
      [4, 2, 20],
      [6, 2, utf8],
      [12, 2, day],
      [14, 4, sum],
      [18, 4, size],
      [22, 4, size],
      [26, 2, lengthOf(name)],
    ],
    name,
  );

/** The list at the end, which says where each file is. */
export function endOf(files: Written[], at: number): Uint8Array {
  const rows = files.map((file) =>
    fields(
      46,
      [
        [0, 4, 0x02014b50],
        [4, 2, 20],
        [6, 2, 20],
        [8, 2, utf8],
        [14, 2, day],
        [16, 4, file.sum],
        [20, 4, file.size],
        [24, 4, file.size],
        [28, 2, lengthOf(file.name)],
        [42, 4, file.at],
      ],
      file.name,
    ),
  );
  const size = rows.reduce((sum, { length }) => sum + length, 0);
  const last = fields(22, [
    [0, 4, 0x06054b50],
    [8, 2, files.length],
    [10, 2, files.length],
    [12, 4, size],
    [16, 4, at],
  ]);
  const all = new Uint8Array(size + last.length);
  let to = 0;
  for (const part of [...rows, last]) {
    all.set(part, to);
    to += part.length;
  }
  return all;
}
