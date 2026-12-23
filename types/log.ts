import type { Constants } from "@/services";
import type { EnumValue } from "./enum";

export type MetricKind = EnumValue<typeof Constants.MetricKinds>;
export type EntryKind = EnumValue<typeof Constants.EntryKinds>;
export type Nutrient = EnumValue<typeof Constants.Nutrients>;
export type LogKind = MetricKind | EntryKind;

export type CoffeeServing = { ml: number; milkPercent: number };

export type Session = {
  mode: "lift" | "cardio" | "body" | "stretch";
  sets: string;
  reps: string;
  load: string;
  minutes: string;
  distance: string;
  exerciseId?: string;
  estimated?: boolean;
};
export type LogEntry = Nutrition & {
  session?: string | null;
  id: number;
  kind: LogKind;
  name: string | null;
  value: number;
};

export type RecentFood = Nutrition & {
  session?: string | null;
  kind: EntryKind;
  name: string;
  value: number;
};

export type Nutrition = Partial<Record<Nutrient, number | null>>;

export interface LogDay {
  key: string;
  date: Date;
}
