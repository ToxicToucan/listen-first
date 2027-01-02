/** Everything that was read, in a database on the phone. */

import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

import type { Doc, Mark, Place, Section } from '@/domain/doc';
import { missingPage, type Page, type Reading } from '@/domain/pages';
import type { StudyWord } from '@/domain/study';

import { bringUp } from './steps';

let opening: Promise<SQLiteDatabase> | null = null;
/** For a backup, which needs all of it at once. */
export const database = () =>
  (opening ??= open().catch((error) => {
    // The next one who asks tries again.
    opening = null;
    throw error;
  }));

async function open() {
  const db = await openDatabaseAsync('library.db');
  await db.execAsync('PRAGMA journal_mode = WAL');
  await bringUp(db);
  return db;
}

type DocRow = Omit<Doc, 'place'> & Omit<Place, 'line'> & { line: string | null };
const toDoc = ({ line, word, letter, near, ...doc }: DocRow): Doc => ({
  ...doc,
  place: line ? { line, word, letter, near } : null,
});
const columns = 'id, kind, title, at, total, source, line, word, letter, near, done, minutes';

export const library = {
  /** The ones that were open last, and those that are pinned, however long ago that was. */
  async recent(pins: string[] = []): Promise<Doc[]> {
    const db = await database();
    const rows = await db.getAllAsync<DocRow>(
      `SELECT ${columns} FROM docs WHERE deleted_at IS NULL AND (
         id IN (SELECT id FROM docs WHERE deleted_at IS NULL ORDER BY at DESC LIMIT 200)
         OR id IN (SELECT value FROM json_each(?)))
       ORDER BY at DESC`,
      JSON.stringify(pins),
    );
    return rows.map(toDoc);
  },
  /** Every text there is, for a search. */
  async all(): Promise<Doc[]> {
    const db = await database();
    const rows = await db.getAllAsync<DocRow>(
      `SELECT ${columns} FROM docs WHERE deleted_at IS NULL ORDER BY at DESC`,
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
  /** A text with all its sections. It is only in the list once it is whole, so a second try doubles nothing. */
  async addText(doc: Doc, sections: Section[]): Promise<void> {
    const db = await database();
    await db.runAsync('DELETE FROM docs WHERE id = ?', doc.id);
    await db.runAsync('DELETE FROM sections WHERE doc = ?', doc.id);
    for (const section of sections) await library.addSection(doc.id, section);
    await library.addDoc(doc);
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
  /** It only goes from the list, and waits on the page of deleted texts. */
  async setDeleted(id: string, isDeleted: boolean): Promise<void> {
    await (
      await database()
    ).runAsync('UPDATE docs SET deleted_at = ? WHERE id = ?', isDeleted ? Date.now() : null, id);
  },
  async deleted(): Promise<(Doc & { deletedAt: number })[]> {
    const db = await database();
    const rows = await db.getAllAsync<DocRow & { deletedAt: number }>(
      `SELECT ${columns}, deleted_at AS deletedAt FROM docs WHERE deleted_at IS NOT NULL ORDER BY deleted_at DESC`,
    );
    return rows.map((row) => ({ ...toDoc(row), deletedAt: row.deletedAt }));
  },
  /** Takes texts away for good. Only ones that were deleted go. */
  async dropForGood(ids: string[]): Promise<void> {
    const db = await database();
    for (const id of ids) {
      const { changes } = await db.runAsync('DELETE FROM docs WHERE id = ? AND deleted_at IS NOT NULL', id);
      if (changes === 0) continue;
      for (const table of ['sections', 'pages', 'marks'])
        await db.runAsync(`DELETE FROM ${table} WHERE doc = ?`, id);
    }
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
