/** Opens a deck that was exported from Anki, and keeps its words on the phone. Nothing of it is ever sent anywhere. */

import { Directory, File, FileMode, Paths } from 'expo-file-system';
import { deserializeDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

import { deckName, deckOf, mediaNames, type DeckFile, type Note } from '@/domain/deck';
import { entriesIn, entryIn, type Entry, type Read } from '@/domain/zip';

/** Newest first. A new export has an old file too, which only says that Anki is too old. */
const kinds = ['collection.anki21b', 'collection.anki21', 'collection.anki2'];

/** Reads parts of a file, and never all of it. */
async function reading<T>(file: File, what: (read: Read, size: number) => Promise<T>): Promise<T> {
  const handle = file.open(FileMode.ReadOnly);
  try {
    return await what((from, length) => {
      handle.offset = from;
      return handle.readBytes(length);
    }, file.size ?? 0);
  } finally {
    handle.close();
  }
}

/** Reads the cards, and keeps the deck for its sounds and pictures. */
export const readDeck = (uri: string, title: string): Promise<DeckFile> =>
  reading(new File(uri), async (read, size) => {
    const entries = await entriesIn(read, size);
    const kind = kinds.find((one) => entries.has(one));
    if (!kind) throw new Error('not a deck');
    const deck = await cardsIn(await entryIn(read, entries.get(kind)!), title);
    if (deck.words.length === 0) return deck;
    const list = entries.get('media');
    const names = list ? mediaNames(await entryIn(read, list)) : new Map<string, string>();
    const media: Record<string, Entry> = {};
    for (const { sound, lineSound, picture } of deck.words) {
      for (const name of [sound, lineSound, picture]) {
        const entry = name && entries.get(names.get(name) ?? '');
        if (name && entry) media[name] = entry;
      }
    }
    if (Object.keys(media).length === 0) return deck;
    home().create({ intermediates: true, idempotent: true });
    const source = `${Date.now()}.apkg`;
    await new File(uri).copy(new File(home(), source));
    return { ...deck, source, media };
  });

async function cardsIn(data: Uint8Array, title: string): Promise<DeckFile> {
  // A database in memory can't have a second file beside it, so these two say that it has none.
  data[18] = data[19] = 1;
  hideOwnSorting(data);
  const db = await deserializeDatabaseAsync(data);
  try {
    const fields = await fieldNames(db);
    const rows = await db.getAllAsync<{ type: string; fields: string }>(
      'SELECT CAST(mid AS TEXT) AS type, flds AS fields FROM notes ORDER BY id',
    );
    const notes = rows.map(({ type, fields: values }): Note => ({
      names: fields.get(type) ?? [],
      values: values.split('\x1f'),
    }));
    return deckOf(deckName(await deckNames(db).catch(() => [])) ?? title, notes);
  } finally {
    await db.closeAsync();
  }
}

const hasTable = (db: SQLiteDatabase, name: string) =>
  db.getFirstAsync('SELECT 1 FROM sqlite_master WHERE name = ?', name);

async function deckNames(db: SQLiteDatabase): Promise<string[]> {
  if (await hasTable(db, 'decks')) {
    return (await db.getAllAsync<{ name: string }>('SELECT name FROM decks')).map(({ name }) => name);
  }
  const row = await db.getFirstAsync<{ decks: string }>('SELECT decks FROM col');
  return Object.values<{ name: string }>(JSON.parse(row?.decks || '{}')).map(({ name }) => name);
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
  if (await hasTable(db, 'fields')) {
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

const home = () => new Directory(Paths.document, 'french-deck');
const cards = () => new File(home(), 'decks.json');
/** Until there could be more than one. */
const oneCard = () => new File(home(), 'cards.json');

export async function keptDecks(): Promise<DeckFile[]> {
  const decks: DeckFile[] = cards().exists
    ? JSON.parse(await cards().text())
    : oneCard().exists
      ? [JSON.parse(await oneCard().text())]
      : [];
  const sources = new Set(decks.map(({ source }) => source));
  // One that was taken out could come back until now.
  if (home().exists) {
    for (const file of home().list()) {
      if (file instanceof File && file.name.endsWith('.apkg') && !sources.has(file.name)) file.delete();
    }
  }
  return decks;
}
export function keepDecks(decks: DeckFile[]): void {
  home().create({ intermediates: true, idempotent: true });
  const file = cards();
  file.create({ overwrite: true });
  file.write(JSON.stringify(decks));
  if (oneCard().exists) oneCard().delete();
}

/** A sound or a picture of the deck as a file of its own, or null when it isn't there. */
export async function deckMedia({ source, media }: DeckFile, name: string): Promise<string | null> {
  const entry = media?.[name];
  if (!source || !entry) return null;
  const folder = new Directory(Paths.cache, 'deck');
  folder.create({ intermediates: true, idempotent: true });
  const ending = /\.[a-z0-9]+$/i.exec(name)?.[0] ?? '';
  const file = new File(folder, `${source.replace('.apkg', '')}-${entry.at}${ending}`);
  if (!file.exists) {
    const bytes = await reading(new File(home(), source), (read) => entryIn(read, entry));
    file.create({ overwrite: true });
    file.write(bytes);
  }
  return file.uri;
}
