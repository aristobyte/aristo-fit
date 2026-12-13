import { getDatabase } from "../../data/localDatabase";

export type MetricKind = "budget" | "weight" | "water";
export type EntryKind =
  | "exercise"
  | "breakfast"
  | "morningSnack"
  | "lunch"
  | "afternoonSnack"
  | "dinner";

export type LogKind = MetricKind | EntryKind;

export type LogEntry = {
  id: number;
  kind: LogKind;
  name: string | null;
  value: number;
};

export function localDayKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export async function readLog(day: string) {
  const db = await getDatabase();
  return db.getAllAsync<LogEntry>(
    `WITH previous_target AS (
       SELECT id, kind, name, value FROM daily_log
       WHERE kind = 'budget' AND day < ? AND NOT EXISTS (
         SELECT 1 FROM daily_log WHERE day = ? AND kind = 'budget'
       ) ORDER BY day DESC LIMIT 1
     )
     SELECT id, kind, name, value FROM daily_log WHERE day = ?
     UNION ALL SELECT id, kind, name, value FROM previous_target ORDER BY id`,
    day, day, day,
  );
}

export type RecentFood = { kind: EntryKind; name: string; value: number };

export async function readRecentFoods() {
  const db = await getDatabase();
  return db.getAllAsync<RecentFood>(
    `SELECT kind, name, value FROM daily_log
     WHERE name IS NOT NULL AND kind <> 'exercise'
     GROUP BY kind, name, value ORDER BY MAX(id) DESC LIMIT 20`,
  );
}

export async function saveLogEntry(
  day: string,
  entry: Omit<LogEntry, "id">,
  id?: number,
): Promise<LogEntry> {
  const db = await getDatabase();
  if (entry.name === null) {
    const saved = await db.getFirstAsync<LogEntry>(
      `INSERT INTO daily_log (day, kind, value) VALUES (?, ?, ?)
       ON CONFLICT(day, kind) WHERE name IS NULL DO UPDATE SET value = excluded.value
       RETURNING id, kind, name, value`,
      day, entry.kind, entry.value,
    );
    if (!saved) throw new Error("The daily metric could not be saved.");
    return saved;
  }

  if (id !== undefined) {
    await db.runAsync(
      "UPDATE daily_log SET name = ?, value = ? WHERE day = ? AND id = ?",
      entry.name, entry.value, day, id,
    );
    return { ...entry, id };
  }

  const result = await db.runAsync(
    "INSERT INTO daily_log (day, kind, name, value) VALUES (?, ?, ?, ?)",
    day, entry.kind, entry.name, entry.value,
  );
  return { ...entry, id: result.lastInsertRowId };
}

export async function removeLogEntry(day: string, id: number) {
  const db = await getDatabase();
  await db.runAsync("DELETE FROM daily_log WHERE day = ? AND id = ?", day, id);
}
