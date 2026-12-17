import type { LogEntry, RecentFood } from "@/models";
import { databaseService } from "@/services";

export function localDayKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export async function readLog(day: string) {
  return databaseService.queryAll<LogEntry>(
    `WITH previous_target AS (
       SELECT id, kind, name, value, protein, carbs, fat, fibre FROM daily_log
       WHERE kind = 'budget' AND day < ? AND NOT EXISTS (
         SELECT 1 FROM daily_log WHERE day = ? AND kind = 'budget'
       ) ORDER BY day DESC LIMIT 1
     )
     SELECT id, kind, name, value, protein, carbs, fat, fibre FROM daily_log WHERE day = ?
     UNION ALL SELECT id, kind, name, value, protein, carbs, fat, fibre FROM previous_target ORDER BY id`,
    day, day, day,
  );
}

export async function readRecentFoods() {
  return databaseService.queryAll<RecentFood>(
    `SELECT kind, name, value, protein, carbs, fat, fibre FROM daily_log
     WHERE name IS NOT NULL AND kind <> 'exercise'
     GROUP BY kind, name, value, protein, carbs, fat, fibre ORDER BY MAX(id) DESC LIMIT 20`,
  );
}

export async function saveLogEntry(
  day: string,
  entry: Omit<LogEntry, "id">,
  id?: number,
): Promise<LogEntry> {
  if (entry.name === null) {
    const saved = await databaseService.queryOne<LogEntry>(
      `INSERT INTO daily_log (day, kind, value) VALUES (?, ?, ?)
       ON CONFLICT(day, kind) WHERE name IS NULL DO UPDATE SET value = excluded.value
       RETURNING id, kind, name, value`,
      day, entry.kind, entry.value,
    );
    if (!saved) throw new Error("The daily metric could not be saved.");
    return saved;
  }

  if (id !== undefined) {
    const result = await databaseService.updateById(
      "daily_log", id, entry, { day },
    );
    if (result.changes === 0) throw new Error("The log entry no longer exists on this day.");
    return { ...entry, id };
  }

  const result = await databaseService.create("daily_log", { day, ...entry });
  return { ...entry, id: result.lastInsertRowId };
}

export async function removeLogEntry(day: string, id: number) {
  await databaseService.deleteById("daily_log", id, { day });
}
