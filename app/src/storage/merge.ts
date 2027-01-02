/** A copy of the library for a backup, and the way back. What is on the iPhone always stays as it is. */

import type { Adds } from '@/domain/backup';

import type { Db } from './steps';

/** The code of the PC lets anyone in who has it, so it stays on the phone. The others say things about this phone only. */
const staysHere = ['pc', 'backedUp', 'restored', 'autoBackup', 'lastPlace'];
/** Lists in the settings that grow together. */
const lists = ['ownVoices', 'favorites', 'pins'];
/** What belongs to a text, and comes back with it. Every other table is looked at by itself below. */
const ofTexts = ['sections', 'pages', 'marks'];
export const tables = ['docs', ...ofTexts, 'study', 'settings'];

/** Beside the library, the backup is called `old`. */
async function beside<T>(db: Db, path: string, what: () => Promise<T>): Promise<T> {
  await db.runAsync('ATTACH DATABASE ? AS old', path);
  try {
    return await what();
  } finally {
    await db.execAsync('DETACH DATABASE old');
  }
}

/** Writes a whole copy there. What was deleted and what stays here isn't in it, also not between the lines. */
export async function copyLibrary(db: Db, path: string): Promise<void> {
  await db.runAsync('VACUUM INTO ?', path);
  await beside(db, path, async () => {
    await db.execAsync('PRAGMA old.secure_delete = ON');
    for (const table of ofTexts)
      await db.execAsync(
        `DELETE FROM old.${table} WHERE doc NOT IN (SELECT id FROM old.docs WHERE deleted_at IS NULL)`,
      );
    // Settings of one text are named after it, and can have sentences of it in them.
    await db.execAsync(
      "DELETE FROM old.settings WHERE substr(name, instr(name, ' ') + 1) IN (SELECT id FROM old.docs WHERE deleted_at IS NOT NULL)",
    );
    await db.execAsync('DELETE FROM old.docs WHERE deleted_at IS NOT NULL');
    for (const name of staysHere) await db.runAsync('DELETE FROM old.settings WHERE name = ?', name);
  });
}

const countOf = async (db: Db, from: string) =>
  (await db.getFirstAsync<{ count: number }>(`SELECT COUNT(*) AS count FROM ${from}`))!.count;
const settingOf = async <T>(db: Db, where: 'main' | 'old', name: string): Promise<T | null> => {
  const row = await db.getFirstAsync<{ value: string }>(
    `SELECT value FROM ${where}.settings WHERE name = ?`,
    name,
  );
  try {
    return row ? (JSON.parse(row.value) as T) : null;
  } catch {
    return null;
  }
};
/** `last` is one lesson, and the others are lists that grow, such as `done`. */
type Course = { last?: string | null; done?: string[]; [list: string]: unknown };

/** How much is in the library, for the list on a backup. */
export async function countAll(db: Db) {
  return {
    texts: await countOf(db, 'main.docs WHERE deleted_at IS NULL'),
    marks: await countOf(db, 'main.marks WHERE doc IN (SELECT id FROM main.docs WHERE deleted_at IS NULL)'),
    words: await countOf(db, 'main.study'),
    lessons: (await settingOf<Course>(db, 'main', 'course'))?.done?.length ?? 0,
  };
}

/** Changes with everything that a backup would have in it. It is quick, because it only counts and adds up. */
export async function stateOf(db: Db): Promise<string> {
  const all = await db.getAllAsync<{ value: string }>(
    `SELECT COUNT(*) || ' ' || TOTAL(at) || ' ' || TOTAL(done) || ' ' || TOTAL(letter) || ' ' || TOTAL(LENGTH(title)) AS value
       FROM main.docs WHERE deleted_at IS NULL
     UNION ALL SELECT COUNT(*) || ' ' || TOTAL(LENGTH(data)) FROM main.sections
     UNION ALL SELECT COUNT(*) || ' ' || TOTAL(LENGTH(reading)) FROM main.pages
     UNION ALL SELECT COUNT(*) || ' ' || TOTAL(LENGTH(data)) FROM main.marks
     UNION ALL SELECT COUNT(*) || ' ' || TOTAL(at) || ' ' || TOTAL(LENGTH(data)) FROM main.study
     UNION ALL SELECT COUNT(*) || ' ' || TOTAL(LENGTH(value)) FROM main.settings
       WHERE name NOT IN (${staysHere.map((name) => `'${name}'`).join()})`,
  );
  return all.map(({ value }) => value).join();
}

/** A text that was deleted here a moment ago isn't here. */
const isNew = 'id NOT IN (SELECT id FROM main.docs WHERE deleted_at IS NULL)';
const isNewWord = `id NOT IN (SELECT id FROM main.study)
  AND lower(json_extract(data, '$.word')) NOT IN (SELECT lower(json_extract(data, '$.word')) FROM main.study)`;

async function courseOf(db: Db) {
  const [here, there] = [
    (await settingOf<Course>(db, 'main', 'course')) ?? {},
    (await settingOf<Course>(db, 'old', 'course')) ?? {},
  ];
  const course: Course = { ...there, ...here, last: here.last ?? there.last ?? null, done: [] };
  for (const name of Object.keys(course))
    if ([here[name], there[name]].some(Array.isArray))
      course[name] = [...new Set([there[name] ?? [], here[name] ?? []].flat())];
  return { course, added: course.done!.length - (here.done?.length ?? 0) };
}

/** What a backup has that isn't here. */
export const whatIsNew = (db: Db, path: string): Promise<Adds & { ids: string[] }> =>
  beside(db, path, async () => {
    const ids = (await db.getAllAsync<{ id: string }>(`SELECT id FROM old.docs WHERE ${isNew}`)).map(
      ({ id }) => id,
    );
    const words = await countOf(db, `old.study WHERE ${isNewWord}`);
    return { ids, texts: ids.length, words, lessons: (await courseOf(db)).added };
  });

const columnsOf = async (db: Db, table: string) =>
  (await db.getAllAsync<{ name: string }>(`PRAGMA main.table_info(${table})`))
    .map(({ name }) => `"${name}"`)
    .join(', ');

/** Adds what isn't here, all of it or nothing. */
export const addFrom = (db: Db, path: string): Promise<void> =>
  beside(db, path, async () => {
    await db.execAsync('BEGIN IMMEDIATE');
    try {
      const docs = await columnsOf(db, 'docs');
      await db.execAsync(`CREATE TEMP TABLE coming AS SELECT id FROM old.docs WHERE ${isNew}`);
      for (const table of ofTexts) {
        const columns = await columnsOf(db, table);
        await db.execAsync(
          `DELETE FROM main.${table} WHERE doc IN (SELECT id FROM coming);
           INSERT OR IGNORE INTO main.${table} (${columns})
             SELECT ${columns} FROM old.${table} WHERE doc IN (SELECT id FROM coming);`,
        );
      }
      await db.execAsync(
        `INSERT OR REPLACE INTO main.docs (${docs}) SELECT ${docs} FROM old.docs WHERE id IN (SELECT id FROM coming);
         DROP TABLE coming;
         INSERT INTO main.study (id, at, data) SELECT id, at, data FROM old.study WHERE ${isNewWord};`,
      );
      await addSettings(db);
      await db.execAsync('COMMIT');
    } catch (error) {
      await db.execAsync('ROLLBACK');
      throw error;
    }
  });

async function addSettings(db: Db): Promise<void> {
  const put = (name: string, value: unknown) =>
    db.runAsync(
      'INSERT OR REPLACE INTO main.settings (name, value) VALUES (?, ?)',
      name,
      JSON.stringify(value),
    );
  const { course } = await courseOf(db);
  if (course.last !== null || course.done!.length > 0) await put('course', course);
  for (const name of lists) {
    const [here, there] = [
      await settingOf<unknown[]>(db, 'main', name),
      await settingOf<unknown[]>(db, 'old', name),
    ];
    if (!here || !there) continue;
    const idOf = (one: unknown) => (typeof one === 'string' ? one : (one as { id: string }).id);
    await put(name, [...here, ...there.filter((one) => !here.some((other) => idOf(other) === idOf(one)))]);
  }
  await db.execAsync(
    `INSERT OR IGNORE INTO main.settings (name, value)
       SELECT name, value FROM old.settings WHERE name NOT IN (${staysHere.map((name) => `'${name}'`).join()})`,
  );
}
