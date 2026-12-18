import type { SQLiteBindValue, SQLiteRunResult } from "expo-sqlite";
import type { Table, IdTable, Tables, Fields, Scope } from "@/models";

export interface IDatabaseService {
  queryAll<Row>(sql: string, ...values: SQLiteBindValue[]): Promise<Row[]>;
  queryOne<Row>(sql: string, ...values: SQLiteBindValue[]): Promise<Row | null>;
  execute(sql: string, ...values: SQLiteBindValue[]): Promise<SQLiteRunResult>;
  readAll<T extends Table>(table: T): Promise<Tables[T][]>;
  readById<T extends IdTable>(table: T, id: number, scope?: Scope<T>): Promise<Tables[T] | null>;
  create<T extends IdTable>(table: T, record: Fields<T>): Promise<SQLiteRunResult>;
  updateById<T extends IdTable>(
    table: T,
    id: number,
    changes: Scope<T>,
    scope?: Scope<T>,
  ): Promise<SQLiteRunResult>;
  deleteById<T extends IdTable>(table: T, id: number, scope?: Scope<T>): Promise<SQLiteRunResult>;
}
