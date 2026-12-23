import { Constants } from "./Constants";
import type { Nutrient } from "@/types";
import type { IQueries } from "./interfaces";

export const Queries = class Queries {
  static addNutrient(key: Nutrient) {
    return `ALTER TABLE daily_log ADD COLUMN ${key} REAL`;
  }
  static readonly addSession = "ALTER TABLE daily_log ADD COLUMN session TEXT";
  static readonly schema = `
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
        CREATE TABLE IF NOT EXISTS onboarding (
          profile_id INTEGER PRIMARY KEY,
          selection TEXT
        );
        CREATE TABLE IF NOT EXISTS preferences (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS local_profile (
          id INTEGER PRIMARY KEY CHECK(id = ${Constants.LOCAL_PROFILE_ID}),
          display_name TEXT NOT NULL
        );
      `;
  static readonly columns = "PRAGMA table_info(daily_log)";
  static readonly log = {
    read: `WITH previous_target AS (
       SELECT id, kind, name, value, protein, carbs, fat, fibre, session FROM daily_log
       WHERE kind = '${Constants.MetricKinds.BUDGET}' AND day < ? AND NOT EXISTS (
         SELECT 1 FROM daily_log WHERE day = ? AND kind = '${Constants.MetricKinds.BUDGET}'
       ) ORDER BY day DESC LIMIT 1
     )
     SELECT id, kind, name, value, protein, carbs, fat, fibre, session FROM daily_log WHERE day = ?
     UNION ALL SELECT id, kind, name, value, protein, carbs, fat, fibre, session FROM previous_target ORDER BY id`,
    recentFoods: `SELECT kind, name, value, protein, carbs, fat, fibre FROM daily_log
     WHERE name IS NOT NULL AND kind NOT IN ('${Constants.EntryKinds.EXERCISE}', '${Constants.MetricKinds.COFFEE}')
     GROUP BY kind, name, value, protein, carbs, fat, fibre ORDER BY MAX(id) DESC LIMIT 20`,
    upsertMetric: `INSERT INTO daily_log (day, kind, value) VALUES (?, ?, ?)
       ON CONFLICT(day, kind) WHERE name IS NULL DO UPDATE SET value = excluded.value
       RETURNING id, kind, name, value`,
  } as const;
  static readonly achievements = {
    read: "SELECT value FROM preferences WHERE key = 'achievements'",
    save: "INSERT INTO preferences (key, value) VALUES ('achievements', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
  };
  static readonly options = {
    read: "SELECT value FROM preferences WHERE key = 'options'",
    save: "INSERT INTO preferences (key, value) VALUES ('options', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
  };
  static readonly theme = {
    read: "SELECT value FROM preferences WHERE key = 'theme'",
    save: `INSERT INTO preferences (key, value) VALUES ('theme', ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
  } as const;

  static readonly profile = {
    saveName: `INSERT INTO local_profile (id, display_name) VALUES (${Constants.LOCAL_PROFILE_ID}, ?)
     ON CONFLICT(id) DO UPDATE SET display_name = excluded.display_name`,
    readSelection: `SELECT selection FROM onboarding WHERE profile_id = ${Constants.LOCAL_PROFILE_ID}`,
    saveSelection: `INSERT INTO onboarding (profile_id, selection) VALUES (${Constants.LOCAL_PROFILE_ID}, ?)
     ON CONFLICT(profile_id) DO UPDATE SET selection = excluded.selection`,
  } as const;
} satisfies IQueries;
