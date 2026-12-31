/** A browser keeps what it fetched in its memory. */

export async function fetchFile(url: string, headers: Record<string, string>): Promise<string> {
  const answer = await fetch(url, { headers });
  if (!answer.ok) throw new Error('no file');
  return URL.createObjectURL(await answer.blob());
}
export const dropFetched = (file: string): void => URL.revokeObjectURL(file);
