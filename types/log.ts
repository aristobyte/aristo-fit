import type { Constants } from "@/services";
import type { EnumValue } from "./enum";

export type MetricKind = EnumValue<typeof Constants.MetricKinds>;
export type EntryKind = EnumValue<typeof Constants.EntryKinds>;
export type Nutrient = EnumValue<typeof Constants.Nutrients>;
export type LogKind = MetricKind | EntryKind;

export type LogEntry = Nutrition & {
  id: number;
  kind: LogKind;
  name: string | null;
  value: number;
};

export type RecentFood = Nutrition & { kind: EntryKind; name: string; value: number };

export type Nutrition = Partial<Record<Nutrient, number | null>>;

export interface LogDay {
  key: string;
  date: Date;
}
