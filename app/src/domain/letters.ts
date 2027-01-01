/** Turns the bytes of a text file or a web page into letters, also when they aren't written the usual way. */

/** What Windows has where Latin 1 has nothing. */
const windows = '€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008dŽ\u008f\u0090‘’“”•–—˜™š›œ\u009džŸ';

function join(bytes: Uint8Array, letterAt: (at: number) => number, step: number): string {
  const parts: string[] = [];
  const size = 8192;
  for (let from = 0; from + step <= bytes.length; from += size * step) {
    const codes: number[] = [];
    for (let at = from; at + step <= bytes.length && at < from + size * step; at += step)
      codes.push(letterAt(at));
    parts.push(String.fromCharCode(...codes));
  }
  return parts.join('');
}

/** Almost everything is UTF-8. Older files from Windows, and older French pages, aren't, and "é" would be lost. */
export function lettersOf(bytes: Uint8Array): string {
  const [first, second] = bytes;
  // Notepad calls these two "Unicode".
  if (first === 0xff && second === 0xfe)
    return join(bytes.subarray(2), (at) => bytes[at + 2] | (bytes[at + 3] << 8), 2);
  if (first === 0xfe && second === 0xff)
    return join(bytes.subarray(2), (at) => (bytes[at + 2] << 8) | bytes[at + 3], 2);
  const text = new TextDecoder().decode(bytes);
  const lost = text.split('\ufffd').length - 1;
  if (lost === 0) return text;
  // One broken letter in a file that is fine otherwise doesn't change how all others are read.
  const fine = text.match(/[\u0080-\ufffc]/g)?.length ?? 0;
  if (fine >= lost) return text;
  return join(
    bytes,
    (at) => (bytes[at] >= 0x80 && bytes[at] < 0xa0 ? windows.charCodeAt(bytes[at] - 0x80) : bytes[at]),
    1,
  );
}
