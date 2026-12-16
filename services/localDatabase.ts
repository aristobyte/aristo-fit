import { openDatabaseAsync, type SQLiteDatabase } from "expo-sqlite";

let database: Promise<SQLiteDatabase> | undefined;

export function getDatabase() {
  database ??= openDatabaseAsync("aristo-fit-log.db")
    .then(async (db) => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS daily_log (
          id INTEGER PRIMARY KEY,
          day TEXT NOT NULL,
          kind TEXT NOT NULL,
          name TEXT,
          value REAL NOT NULL
        );
        CREATE INDEX IF NOT EXISTS daily_log_day ON daily_log(day);
        CREATE UNIQUE INDEX IF NOT EXISTS daily_log_unique_metric
          ON daily_log(day, kind) WHERE name IS NULL;
        CREATE TABLE IF NOT EXISTS local_profile (
          id INTEGER PRIMARY KEY CHECK(id = 1),
          display_name TEXT NOT NULL
        );
      `);
      return db;
    })
    .catch((error: unknown) => {
      database = undefined;
      throw error;
    });

  return database;
}

