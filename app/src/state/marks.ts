/** Lines that were marked, and notes on them. */

import { randomUUID } from 'expo-crypto';

import { findPlace, placeAt, type Mark } from '@/domain/doc';
import type { Line } from '@/domain/text';
import { sendAnywhere } from '@/files/send';
import { library } from '@/storage/library';

import { getDesk, narrator, subscribeDesk, tell } from './desk';
import { keep } from './keep';
import { store } from './store';

export const marks = store<{ doc: string | null; all: Mark[] }>({ doc: null, all: [] });

/** Follows what is open. */
subscribeDesk(() => {
  const id = getDesk().doc?.id ?? null;
  if (id === marks.get().doc) return;
  marks.set({ doc: id, all: [] });
  if (!id) return;
  library.marks(id).then(
    (all) => marks.get().doc === id && marks.set({ all: [...marks.get().all, ...all] }),
    () => undefined,
  );
});

export type Placed = Mark & { line: number };
/** The marks with the line each stands at now, from the first to the last. */
export function placed(all: Mark[], lines: Line[]): Placed[] {
  if (all.length === 0 || lines.length === 0) return [];
  const byId = new Map(lines.map(({ id }, line) => [id, line]));
  return all
    .map((mark) => ({ ...mark, line: byId.get(mark.place.line) ?? findPlace(lines, mark.place, 0).line }))
    .sort((a, b) => a.line - b.line);
}

const put = (mark: Mark) => {
  marks.set({ all: [...marks.get().all.filter(({ id }) => id !== mark.id), mark] });
  void keep(`mark ${mark.id}`, () => library.setMark(mark));
};

/** Marks the line that is being read, or takes its mark away. The voice goes on. */
export function toggleMark(line = narrator.now.line) {
  const { doc, lines } = getDesk();
  if (!doc || !lines[line]) return;
  const old = placed(marks.get().all, lines).find((one) => one.line === line);
  if (old) return dropMark(old);
  const mark: Mark = {
    id: randomUUID(),
    doc: doc.id,
    at: Date.now(),
    place: placeAt(lines[line], 0),
    text: lines[line].text,
    note: '',
  };
  put(mark);
  tell('Marked. Find has all marks.', () => dropMark(mark, false));
}
export const setNote = (id: string, note: string) => {
  const mark = marks.get().all.find((one) => one.id === id);
  if (mark && mark.note !== note.trim()) put({ ...mark, note: note.trim() });
};
export function dropMark(mark: Mark, isTold = true) {
  marks.set({ all: marks.get().all.filter(({ id }) => id !== mark.id) });
  void keep(`mark ${mark.id}`, () => library.removeMark(mark.id));
  if (isTold) tell('Mark taken away', () => put(mark));
}

export function sendMarks(): Promise<unknown> {
  const { doc, lines } = getDesk();
  const all = placed(marks.get().all, lines).map(({ text, note }) => `“${text}”${note ? `\n${note}` : ''}`);
  return sendAnywhere([doc?.title, ...all].join('\n\n')).catch(() => tell('That can’t be shared here.'));
}
