import type { EntryKind, LogKind, MetricKind, Nutrient } from "@/types";

export type DailyLogRow = Record<Nutrient, number | null> & {
  id: number;
  day: string;
  session?: string | null;
  kind: LogKind;
  name: string | null;
  value: number;
};

export type DailyLogInsert = Omit<DailyLogRow, "id" | Nutrient> & Partial<Pick<DailyLogRow, Nutrient>>;

export type LogEntryRow = Omit<DailyLogRow, "day">;
export type RecentFoodRow = Pick<DailyLogRow, "value" | Nutrient> & {
  kind: Exclude<EntryKind, "exercise">;
  name: string;
};
export type MetricRow = Pick<DailyLogRow, "id" | "value"> & {
  kind: MetricKind;
  name: null;
};
