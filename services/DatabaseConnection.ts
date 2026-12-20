import type { TableInfoRow } from "@/models";
import type { IDatabaseConnection } from "./interfaces";
import { Constants } from "./Constants";
import { Queries } from "./Queries";
import { ConfigService } from "./ConfigService";
import { openDatabaseAsync, type SQLiteDatabase } from "expo-sqlite";

export const DatabaseConnection = class DatabaseConnection {
  private static database: Promise<SQLiteDatabase> | undefined;

  static getDatabase() {
    DatabaseConnection.database ??= DatabaseConnection.open();
    return DatabaseConnection.database;
  }

  private static async open() {
    try {
      const db = await openDatabaseAsync(Constants.DATABASE_NAME);
      await db.execAsync(Queries.schema);
      const columns = await db.getAllAsync<TableInfoRow>(Queries.columns);
      if (!columns.some((column) => column.name === "session")) await db.execAsync(Queries.addSession);
      for (const key of ConfigService.defaults.nutrientKeys) {
        if (!columns.some((column) => column.name === key)) {
          await db.execAsync(Queries.addNutrient(key));
        }
      }
      return db;
    } catch (error) {
      DatabaseConnection.database = undefined;
      throw error;
    }
  }
} satisfies IDatabaseConnection;
