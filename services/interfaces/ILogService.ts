import type { LogEntry, RecentFood } from "@/types";

export interface ILogService {
  readLog(day: string): Promise<LogEntry[]>;
  readRecentFoods(): Promise<RecentFood[]>;
  saveLog(day: string, entry: Omit<LogEntry, "id">, id?: number): Promise<LogEntry>;
  removeLog(day: string, id: number): Promise<void>;
}
