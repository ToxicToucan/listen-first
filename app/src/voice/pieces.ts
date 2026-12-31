/** Puts the answer of the voice server back into pieces: a letter, a length, and what it is. See pc/server.py. */

import type { Piece, WordTime } from './source';

const headSize = 5;

export class PieceReader {
  private rest = new Uint8Array(0);
  isEnded = false;

  /** Takes in what arrived, and gives every piece that is whole. */
  take(bytes: Uint8Array): Piece[] {
    const all = new Uint8Array(this.rest.length + bytes.length);
    all.set(this.rest);
    all.set(bytes, this.rest.length);
    const view = new DataView(all.buffer);
    const found: Piece[] = [];
    let at = 0;
    while (all.length - at >= headSize) {
      const size = view.getUint32(at + 1, true);
      const end = at + headSize + size;
      if (end > all.length) break;
      const body = all.slice(at + headSize, end);
      const kind = String.fromCharCode(all[at]);
      if (kind === 'S') found.push({ sound: body });
      else if (kind === 'W') found.push({ words: JSON.parse(new TextDecoder().decode(body)) as WordTime[] });
      else if (kind === 'E') this.isEnded = true;
      else throw new Error('The voice on the PC had a problem.');
      at = end;
    }
    this.rest = all.slice(at);
    return found;
  }
}
