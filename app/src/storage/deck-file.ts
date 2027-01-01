/** Opens a deck that was exported from Anki, and keeps its words on the phone. Nothing of it is ever sent anywhere. */

import { File, Paths } from 'expo-file-system';
import { deserializeDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';
import { unzipSync } from 'fflate';
import { decompress } from 'fzstd';

import { deckOf, type DeckFile, type Note } from '@/domain/deck';

/** Newest first. A new export has an old file too, which only says that Anki is too old. */
const kinds = ['collection.anki21b', 'collection.anki21', 'collection.anki2'];

export async function readDeck(bytes: Uint8Array, name: string): Promise<DeckFile> {
  const files = unzipSync(bytes, { filter: (file) => kinds.includes(file.name) });
  const kind = kinds.find((one) => files[one]);
  if (!kind) throw new Error('not a deck');
  const data = kind.endsWith('b') ? decompress(files[kind]) : files[kind];
  // A database in memory can't have a second file beside it, so these two say that it has none.
  data[18] = data[19] = 1;
  hideOwnSorting(data);
  const db = await deserializeDatabaseAsync(data);
  try {
    const names = await fieldNames(db);
    const rows = await db.getAllAsync<{ type: string; fields: string }>(
      'SELECT CAST(mid AS TEXT) AS type, flds AS fields FROM notes ORDER BY id',
    );
    return deckOf(
      name,
      rows.map(({ type, fields }): Note => ({ names: names.get(type) ?? [], values: fields.split('\x1f') })),
    );
  } finally {
    await db.closeAsync();
  }
}

/** Anki sorts names in a way that only Anki has, and a table that says so can't be read. Nothing is sorted here, so any other will do. */
function hideOwnSorting(data: Uint8Array): void {
  const [own, other] = ['unicase', 'nocase '].map((name) => new TextEncoder().encode(name));
  for (let at = data.indexOf(own[0]); at >= 0; at = data.indexOf(own[0], at + 1)) {
    if (own.every((letter, next) => data[at + next] === letter)) data.set(other, at);
  }
}

/** The names of the fields, for each type of note. Old decks keep them as JSON and new ones in a table. */
async function fieldNames(db: SQLiteDatabase): Promise<Map<string, string[]>> {
  const names = new Map<string, string[]>();
  const isNew = await db.getFirstAsync("SELECT 1 FROM sqlite_master WHERE name = 'fields'");
  if (isNew) {
    const rows = await db.getAllAsync<{ type: string; name: string }>(
      'SELECT CAST(ntid AS TEXT) AS type, name FROM fields ORDER BY ntid, ord',
    );
    for (const { type, name } of rows) names.set(type, [...(names.get(type) ?? []), name]);
    return names;
  }
  const row = await db.getFirstAsync<{ models: string }>('SELECT models FROM col');
  const models: Record<string, { flds: { name: string }[] }> = JSON.parse(row?.models || '{}');
  for (const [type, { flds }] of Object.entries(models)) {
    names.set(
      type,
      flds.map(({ name }) => name),
    );
  }
  return names;
}

const home = () => new File(Paths.document, 'french-deck.json');

export async function keptDeck(): Promise<DeckFile | null> {
  return home().exists ? (JSON.parse(await home().text()) as DeckFile) : null;
}
export function keepDeck(deck: DeckFile | null): void {
  const file = home();
  if (file.exists) file.delete();
  if (!deck) return;
  file.create();
  file.write(JSON.stringify(deck));
}
