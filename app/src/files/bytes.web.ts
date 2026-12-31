/** Reads a whole file that was picked in a browser. */

export const bytesOf = async (file: string): Promise<Uint8Array> =>
  new Uint8Array(await (await fetch(file)).arrayBuffer());
