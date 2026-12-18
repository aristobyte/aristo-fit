import type { SQLiteDatabase } from "expo-sqlite";
import type { DailyLogRow, DailyLogInsert } from "./dailyLog";
import type { LocalProfileRow, OnboardingRow } from "./profile";
import type { PreferenceRow } from "./preferences";

export interface Tables {
  daily_log: DailyLogRow;
  local_profile: LocalProfileRow;
  onboarding: OnboardingRow;
  preferences: PreferenceRow;
}

export type Table = keyof Tables;
export type IdTable = {
  [T in Table]: Tables[T] extends { id: number } ? T : never;
}[Table];

export type Fields<T extends IdTable> = T extends "daily_log" ? DailyLogInsert : Omit<Tables[T], "id">;
export type Scope<T extends IdTable> = Partial<Fields<T>>;
export type Connection = Pick<SQLiteDatabase, "getAllAsync" | "getFirstAsync" | "runAsync">;

export interface TableInfoRow {
  name: string;
}
