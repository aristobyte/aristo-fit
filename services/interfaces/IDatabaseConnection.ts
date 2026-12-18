import type { SQLiteDatabase } from "expo-sqlite";

export interface IDatabaseConnection {
  getDatabase(): Promise<SQLiteDatabase>;
}
