export type MetricKind = "budget" | "weight" | "water";
export type EntryKind =
  | "exercise"
  | "breakfast"
  | "morningSnack"
  | "lunch"
  | "afternoonSnack"
  | "dinner";

export type LogKind = MetricKind | EntryKind;

export type LogEntry = {
  id: number;
  kind: LogKind;
  name: string | null;
  value: number;
};

export type RecentFood = { kind: EntryKind; name: string; value: number };

export type DailyLogRow = LogEntry & { day: string };
