/** Everything that was read, in a database on the phone. */

import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

import type { Doc, Mark, Place, Section } from '@/domain/doc';
import { missingPage, type Page, type Reading } from '@/domain/pages';
import type { StudyWord } from '@/domain/study';

/** Never change one that was in a build. Add the next one. */
const steps = [
  `CREATE TABLE docs (
     id TEXT PRIMARY KEY, kind TEXT NOT NULL, title TEXT NOT NULL, at INTEGER NOT NULL,
     total INTEGER NOT NULL DEFAULT 0, source TEXT, line TEXT, word INTEGER NOT NULL DEFAULT 0, done REAL NOT NULL DEFAULT 0, minutes INTEGER NOT NULL DEFAULT 1,
     deleted_at INTEGER);
   CREATE TABLE sections (doc TEXT NOT NULL, number INTEGER NOT NULL, data TEXT NOT NULL, PRIMARY KEY (doc, number));
   CREATE TABLE pages (doc TEXT NOT NULL, number INTEGER NOT NULL, data TEXT NOT NULL, reading TEXT, PRIMARY KEY (doc, number));
   CREATE TABLE settings (name TEXT PRIMARY KEY, value TEXT NOT NULL);`,
  // Where a place is by its letter and a few of its words.
  `ALTER TABLE docs ADD COLUMN letter INTEGER;
   ALTER TABLE docs ADD COLUMN near TEXT;`,
  // Words that are kept for learning.
  `CREATE TABLE study (id TEXT PRIMARY KEY, at INTEGER NOT NULL, data TEXT NOT NULL);`,
  // Lines that were marked.
  `CREATE TABLE marks (id TEXT PRIMARY KEY, doc TEXT NOT NULL, data TEXT NOT NULL);
   CREATE INDEX marks_of ON marks (doc);`,
];

let opening: Promise<SQLiteDatabase> | null = null;
const database = () => (opening ??= open());

async function open() {
  const db = await openDatabaseAsync('library.db');
  await db.execAsync('PRAGMA journal_mode = WAL');
  const { user_version: done } = (await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version'))!;
  for (let step = done; step < steps.length; step++) {
    await db.execAsync(`BEGIN; ${steps[step]}; PRAGMA user_version = ${step + 1}; COMMIT;`);
  }
  return db;
}

type DocRow = Omit<Doc, 'place'> & Omit<Place, 'line'> & { line: string | null };
const toDoc = ({ line, word, letter, near, ...doc }: DocRow): Doc => ({
  ...doc,
  place: line ? { line, word, letter, near } : null,
});
const columns = 'id, kind, title, at, total, source, line, word, letter, near, done, minutes';

export const library = {
  async recent(): Promise<Doc[]> {
    const db = await database();
    const rows = await db.getAllAsync<DocRow>(
      `SELECT ${columns} FROM docs WHERE deleted_at IS NULL ORDER BY at DESC LIMIT 200`,
    );
    return rows.map(toDoc);
  },
  async doc(id: string): Promise<Doc | null> {
    const db = await database();
    const row = await db.getFirstAsync<DocRow>(
      `SELECT ${columns} FROM docs WHERE id = ? AND deleted_at IS NULL`,
      id,
    );
    return row && toDoc(row);
  },
  async addDoc({ id, kind, title, at, minutes, total, source }: Doc): Promise<void> {
    const db = await database();
    await db.runAsync(
      'INSERT INTO docs (id, kind, title, at, minutes, total, source) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, kind, title, at, minutes, total, source],
    );
  },
  async touch(id: string): Promise<void> {
    await (await database()).runAsync('UPDATE docs SET at = ? WHERE id = ?', Date.now(), id);
  },
  async setPlace(id: string, { line, word, letter, near }: Place, done: number): Promise<void> {
    await (
      await database()
    ).runAsync(
      'UPDATE docs SET line = ?, word = ?, letter = ?, near = ?, done = ? WHERE id = ?',
      line,
      word,
      letter,
      near,
      done,
      id,
    );
  },
  async setMinutes(id: string, minutes: number): Promise<void> {
    await (await database()).runAsync('UPDATE docs SET minutes = ? WHERE id = ?', minutes, id);
  },
  async rename(id: string, title: string): Promise<void> {
    await (await database()).runAsync('UPDATE docs SET title = ? WHERE id = ?', title, id);
  },
  /** It only goes from the list, so Undo can bring it back. */
  async setDeleted(id: string, isDeleted: boolean): Promise<void> {
    await (
      await database()
    ).runAsync('UPDATE docs SET deleted_at = ? WHERE id = ?', isDeleted ? Date.now() : null, id);
  },
  /** Things that were deleted a day ago or longer are gone for good. Returns their IDs. */
  async sweep(): Promise<string[]> {
    const db = await database();
    const old = await db.getAllAsync<{ id: string }>(
      'SELECT id FROM docs WHERE deleted_at < ?',
      Date.now() - 86_400_000,
    );
    for (const { id } of old) {
      await db.runAsync('DELETE FROM sections WHERE doc = ?', id);
      await db.runAsync('DELETE FROM pages WHERE doc = ?', id);
      await db.runAsync('DELETE FROM marks WHERE doc = ?', id);
      await db.runAsync('DELETE FROM docs WHERE id = ?', id);
    }
    return old.map(({ id }) => id);
  },

  async sections(doc: string): Promise<Section[]> {
    const db = await database();
    const rows = await db.getAllAsync<{ data: string }>(
      'SELECT data FROM sections WHERE doc = ? ORDER BY number',
      doc,
    );
    return rows.map(({ data }) => JSON.parse(data) as Section);
  },
  async addSection(doc: string, section: Section): Promise<void> {
    const db = await database();
    await db.runAsync(
      'INSERT INTO sections (doc, number, data) SELECT ?, COALESCE(MAX(number), 0) + 1, ? FROM sections WHERE doc = ?',
      doc,
      JSON.stringify(section),
      doc,
    );
  },
  /** Puts other words in a section, which keeps its place and its name inside the library. */
  async setSection(doc: string, section: Section): Promise<void> {
    const db = await database();
    await db.runAsync(
      "UPDATE sections SET data = ? WHERE doc = ? AND json_extract(data, '$.id') = ?",
      JSON.stringify(section),
      doc,
      section.id,
    );
  },
  async removeSection(doc: string, id: string): Promise<void> {
    const db = await database();
    await db.runAsync("DELETE FROM sections WHERE doc = ? AND json_extract(data, '$.id') = ?", doc, id);
  },

  async pages(doc: string): Promise<{ page: Page; reading: Reading }[]> {
    const db = await database();
    const rows = await db.getAllAsync<{ number: number; data: string; reading: string }>(
      'SELECT number, data, reading FROM pages WHERE doc = ? ORDER BY number',
      doc,
    );
    const pages: { page: Page; reading: Reading }[] = [];
    for (const { number, data, reading } of rows) {
      // The first builds kept nothing of a page that didn't open.
      while (pages.length < number) pages.push({ page: missingPage, reading: { areas: [], order: [] } });
      pages.push({ page: JSON.parse(data) as Page, reading: JSON.parse(reading) as Reading });
    }
    return pages;
  },
  async addPage(doc: string, number: number, page: Page, reading: Reading): Promise<void> {
    const db = await database();
    await db.runAsync(
      'INSERT OR REPLACE INTO pages (doc, number, data, reading) VALUES (?, ?, ?, ?)',
      doc,
      number,
      JSON.stringify(page),
      JSON.stringify(reading),
    );
  },
  async setReading(doc: string, number: number, reading: Reading): Promise<void> {
    const db = await database();
    await db.runAsync(
      'UPDATE pages SET reading = ? WHERE doc = ? AND number = ?',
      JSON.stringify(reading),
      doc,
      number,
    );
  },

  /** Puts all pages of a comic in a new order. The ones that aren't in it are gone. */
  async setPages(doc: string, pages: { page: Page; reading: Reading }[]): Promise<void> {
    const db = await database();
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM pages WHERE doc = ?', doc);
      for (const [number, { page, reading }] of pages.entries())
        await db.runAsync(
          'INSERT INTO pages (doc, number, data, reading) VALUES (?, ?, ?, ?)',
          doc,
          number,
          JSON.stringify(page),
          JSON.stringify(reading),
        );
      await db.runAsync('UPDATE docs SET total = ? WHERE id = ?', pages.length, doc);
    });
  },

  async marks(doc: string): Promise<Mark[]> {
    const db = await database();
    const rows = await db.getAllAsync<{ data: string }>('SELECT data FROM marks WHERE doc = ?', doc);
    return rows.map(({ data }) => JSON.parse(data) as Mark);
  },
  async setMark(mark: Mark): Promise<void> {
    const db = await database();
    await db.runAsync(
      'INSERT OR REPLACE INTO marks (id, doc, data) VALUES (?, ?, ?)',
      mark.id,
      mark.doc,
      JSON.stringify(mark),
    );
  },
  async removeMark(id: string): Promise<void> {
    await (await database()).runAsync('DELETE FROM marks WHERE id = ?', id);
  },

  async studyWords(): Promise<StudyWord[]> {
    const db = await database();
    const rows = await db.getAllAsync<{ data: string }>('SELECT data FROM study ORDER BY at DESC');
    return rows.map(({ data }) => JSON.parse(data) as StudyWord);
  },
  async setStudyWord(word: StudyWord): Promise<void> {
    const db = await database();
    await db.runAsync(
      'INSERT OR REPLACE INTO study (id, at, data) VALUES (?, ?, ?)',
      word.id,
      word.at,
      JSON.stringify(word),
    );
  },
  async removeStudyWord(id: string): Promise<void> {
    await (await database()).runAsync('DELETE FROM study WHERE id = ?', id);
  },

  async settings(): Promise<Record<string, string>> {
    const db = await database();
    const rows = await db.getAllAsync<{ name: string; value: string }>('SELECT name, value FROM settings');
    return Object.fromEntries(rows.map(({ name, value }) => [name, value]));
  },
  async dropSetting(name: string): Promise<void> {
    await (await database()).runAsync('DELETE FROM settings WHERE name = ?', name);
  },
  async setSetting(name: string, value: string): Promise<void> {
    await (
      await database()
    ).runAsync('INSERT OR REPLACE INTO settings (name, value) VALUES (?, ?)', name, value);
  },
};
