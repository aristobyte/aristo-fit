import type { SQLiteBindValue, SQLiteDatabase } from "expo-sqlite";

import type { DailyLogRow, LocalProfileRow } from "@/models";

import { getDatabase } from "./localDatabase";

type Tables = {
  daily_log: DailyLogRow;
  local_profile: LocalProfileRow;
};

type Table = keyof Tables;
type Fields<T extends Table> = Omit<Tables[T], "id">;
type Scope<T extends Table> = Partial<Fields<T>>;
type Connection = Pick<SQLiteDatabase, "getAllAsync" | "getFirstAsync" | "runAsync">;

function identifier(name: string) {
  return `"${name.replaceAll('"', '""')}"`;
}

function bindFields(record: Record<string, unknown>) {
  return Object.entries(record).map(([column, value]): [string, SQLiteBindValue] => {
    if (value === null || typeof value === "string" || typeof value === "number" ||
        typeof value === "boolean" || value instanceof Uint8Array) {
      return [identifier(column), value];
    }

    throw new Error(`Invalid SQLite value for ${column}.`);
  });
}

function matchId(id: number, scope: Record<string, unknown>) {
  const conditions = ["id = ?"];
  const values: SQLiteBindValue[] = [id];

  for (const [column, value] of bindFields(scope)) {
    conditions.push(`${column} IS ?`);
    values.push(value);
  }

  return { where: conditions.join(" AND "), values };
}

export class DatabaseService {
  constructor(private readonly connect: () => Promise<Connection> = getDatabase) {}

  async queryAll<Row>(sql: string, ...values: SQLiteBindValue[]) {
    const db = await this.connect();
    return db.getAllAsync<Row>(sql, ...values);
  }

  async queryOne<Row>(sql: string, ...values: SQLiteBindValue[]) {
    const db = await this.connect();
    return db.getFirstAsync<Row>(sql, ...values);
  }

  async execute(sql: string, ...values: SQLiteBindValue[]) {
    const db = await this.connect();
    return db.runAsync(sql, ...values);
  }

  readAll<T extends Table>(table: T) {
    return this.queryAll<Tables[T]>(`SELECT * FROM ${identifier(table)}`);
  }

  readById<T extends Table>(table: T, id: number, scope: Scope<T> = {}) {
    const { where, values } = matchId(id, scope);
    return this.queryOne<Tables[T]>(`SELECT * FROM ${identifier(table)} WHERE ${where}`, ...values);
  }

  create<T extends Table>(table: T, record: Fields<T>) {
    const fields = bindFields(record);
    const columns = fields.map(([column]) => column);
    const placeholders = columns.map(() => "?").join(", ");
    return this.execute(
      `INSERT INTO ${identifier(table)} (${columns.join(", ")}) VALUES (${placeholders})`,
      ...fields.map(([, value]) => value),
    );
  }

  async updateById<T extends Table>(table: T, id: number, changes: Scope<T>, scope: Scope<T> = {}) {
    const fields = bindFields(changes);
    const assignments = fields.map(([column]) => `${column} = ?`);
    if (assignments.length === 0) throw new Error("Provide at least one field to update.");

    const { where, values } = matchId(id, scope);
    return this.execute(
      `UPDATE ${identifier(table)} SET ${assignments.join(", ")} WHERE ${where}`,
      ...fields.map(([, value]) => value),
      ...values,
    );
  }

  deleteById<T extends Table>(table: T, id: number, scope: Scope<T> = {}) {
    const { where, values } = matchId(id, scope);
    return this.execute(`DELETE FROM ${identifier(table)} WHERE ${where}`, ...values);
  }
}

export const databaseService = new DatabaseService();
