import type { SQLiteBindValue } from "expo-sqlite";
import { Utils } from "./Utils";
import { DatabaseConnection } from "./DatabaseConnection";
import type { IDatabaseService } from "./interfaces";
import type { Connection, Table, IdTable, Tables, Fields, Scope } from "@/models";

export class DatabaseService implements IDatabaseService {
  constructor(private readonly connect: () => Promise<Connection> = DatabaseConnection.getDatabase) {}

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
    return this.queryAll<Tables[T]>(`SELECT * FROM ${Utils.quoteIdentifier(table)}`);
  }

  readById<T extends IdTable>(table: T, id: number, scope: Scope<T> = {}) {
    const { where, values } = Utils.matchId(id, scope);
    return this.queryOne<Tables[T]>(
      `SELECT * FROM ${Utils.quoteIdentifier(table)} WHERE ${where}`,
      ...values,
    );
  }

  create<T extends IdTable>(table: T, record: Fields<T>) {
    const fields = Utils.bindFields(record);
    const columns = fields.map(([column]) => column);
    const placeholders = columns.map(() => "?").join(", ");
    return this.execute(
      `INSERT INTO ${Utils.quoteIdentifier(table)} (${columns.join(", ")}) VALUES (${placeholders})`,
      ...fields.map(([, value]) => value),
    );
  }

  async updateById<T extends IdTable>(table: T, id: number, changes: Scope<T>, scope: Scope<T> = {}) {
    const fields = Utils.bindFields(changes);
    const assignments = fields.map(([column]) => `${column} = ?`);
    if (assignments.length === 0) throw new Error("Provide at least one field to update.");

    const { where, values } = Utils.matchId(id, scope);
    return this.execute(
      `UPDATE ${Utils.quoteIdentifier(table)} SET ${assignments.join(", ")} WHERE ${where}`,
      ...fields.map(([, value]) => value),
      ...values,
    );
  }

  deleteById<T extends IdTable>(table: T, id: number, scope: Scope<T> = {}) {
    const { where, values } = Utils.matchId(id, scope);
    return this.execute(`DELETE FROM ${Utils.quoteIdentifier(table)} WHERE ${where}`, ...values);
  }
}

export const databaseService = new DatabaseService();
