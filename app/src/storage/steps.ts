/** How the library is built, step by step. A backup goes through the same steps, so an old one still opens. */

/** Never change one that was in a build. Add the next one. */
export const steps = [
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

/** What is needed of a database, so the tests can bring one of their own. */
export type Db = {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, ...values: (string | number | null)[]): Promise<unknown>;
  getFirstAsync<T>(sql: string, ...values: (string | number | null)[]): Promise<T | null>;
  getAllAsync<T>(sql: string, ...values: (string | number | null)[]): Promise<T[]>;
};

export const stepOf = async (db: Db): Promise<number> =>
  (await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version'))!.user_version;

export async function bringUp(db: Db): Promise<void> {
  for (let step = await stepOf(db); step < steps.length; step++)
    await db.execAsync(`BEGIN; ${steps[step]}; PRAGMA user_version = ${step + 1}; COMMIT;`);
}
