import type { LogEntryRow, RecentFoodRow, MetricRow } from "@/models";
import type { LogEntry, RecentFood } from "@/types";
import type { ILogService } from "./interfaces";
import { Queries } from "./Queries";
import { databaseService } from "./DatabaseService";

export const LogService = class LogService {
  static async readLog(day: string): Promise<LogEntry[]> {
    return databaseService.queryAll<LogEntryRow>(Queries.log.read, day, day, day);
  }

  static async readRecentFoods(): Promise<RecentFood[]> {
    return databaseService.queryAll<RecentFoodRow>(Queries.log.recentFoods);
  }

  static async saveLog(day: string, entry: Omit<LogEntry, "id">, id?: number): Promise<LogEntry> {
    if (entry.name === null) {
      const saved = await databaseService.queryOne<MetricRow>(
        Queries.log.upsertMetric,
        day,
        entry.kind,
        entry.value,
      );
      if (!saved) throw new Error("The daily metric could not be saved.");
      return saved;
    }

    if (id !== undefined) {
      const result = await databaseService.updateById("daily_log", id, entry, {
        day,
      });
      if (result.changes === 0) throw new Error("The log entry no longer exists on this day.");
      return { ...entry, id };
    }

    const result = await databaseService.create("daily_log", { day, ...entry });
    return { ...entry, id: result.lastInsertRowId };
  }

  static async removeLog(day: string, id: number) {
    await databaseService.deleteById("daily_log", id, { day });
  }
} satisfies ILogService;
