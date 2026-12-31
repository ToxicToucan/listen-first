/** What other apps shared with this one, from modules/share-in. */

import { requireOptionalNativeModule, type NativeModule } from 'expo';
import { Directory, File, Paths } from 'expo-file-system';

declare class ShareIn extends NativeModule {
  collect(folder: string): Promise<void>;
}
const native = requireOptionalNativeModule<ShareIn>('ShareIn');

export type Shared = {
  files: { file: string; name: string }[];
  url: string | null;
  text: string | null;
  title: string | null;
};

const words = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : null);

/** Everything that waits, the newest last. Each comes once. */
export async function takeShared(): Promise<Shared[]> {
  if (!native) return [];
  const folder = new Directory(Paths.cache, 'shared');
  await native.collect(folder.uri);
  if (!folder.exists) return [];
  const found: (Shared & { at: number })[] = [];
  for (const parcel of folder.list()) {
    if (!(parcel instanceof Directory)) continue;
    // A mark, so a closed app doesn't read it a second time.
    const mark = new File(parcel, 'taken');
    const list = new File(parcel, 'item.json');
    if (mark.exists || !list.exists) continue;
    mark.create();
    try {
      const said = JSON.parse(await list.text()) as Record<string, unknown>;
      const names = Array.isArray(said.files) ? (said.files as { file: string; name?: string }[]) : [];
      const files = names
        .filter(({ file }) => /^[\w.-]+$/.test(file))
        .map(({ file, name }) => ({ file: new File(parcel, file).uri, name: name ?? file }));
      found.push({
        files,
        url: words(said.url),
        text: words(said.text),
        title: words(said.title),
        at: Number(said.at) || 0,
      });
    } catch {
      // Half a parcel can't be read, and the next one may be whole.
    }
  }
  return found.sort((a, b) => a.at - b.at);
}
