/** Browsers have no share sheet to share into this. */
export type Shared = {
  files: { file: string; name: string }[];
  url: string | null;
  text: string | null;
  title: string | null;
};
export const takeShared = (): Promise<Shared[]> => Promise.resolve([]);
