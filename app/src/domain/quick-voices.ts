/** Which voices are a tap away. A list of all of them would be too long for that. */

export type QuickVoice = {
  from: 'kokoro' | 'phonon' | 'pokka' | 'pc' | 'phone';
  id: string;
  name: string;
  isFrench: boolean;
};

export const mostQuick = 9;

/** The ones with a star first, then the others in their usual order. The one that is used is always there. */
export function quickVoices(
  all: QuickVoice[],
  isFrench: boolean,
  favorites: string[],
  used: { from: string; id: string },
): QuickVoice[] {
  const fitting = all.filter((one) => one.isFrench === isFrench);
  const isStarred = ({ from, id }: QuickVoice) => favorites.includes(`${from}/${id}`);
  const sorted = [...fitting.filter(isStarred), ...fitting.filter((one) => !isStarred(one))];
  const isUsed = ({ from, id }: QuickVoice) => from === used.from && id === used.id;
  const first = sorted.slice(0, mostQuick);
  const missing = first.some(isUsed) ? undefined : sorted.find(isUsed);
  return missing ? [...first.slice(0, mostQuick - 1), missing] : first;
}
