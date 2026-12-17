export type MetricKind = "budget" | "weight" | "water";
export type EntryKind =
  | "exercise"
  | "breakfast"
  | "morningSnack"
  | "lunch"
  | "afternoonSnack"
  | "dinner";

export type LogKind = MetricKind | EntryKind;

export type LogEntry = Nutrition & {
  id: number;
  kind: LogKind;
  name: string | null;
  value: number;
};

export type RecentFood = Nutrition & { kind: EntryKind; name: string; value: number };

export type DailyLogRow = LogEntry & { day: string };

export const nutrients = {
  protein: "Protein", carbs: "Carbs", fat: "Fat", fibre: "Fibre",
} as const;
export type Nutrient = keyof typeof nutrients;
export type Nutrition = Partial<Record<Nutrient, number | null>>;
export const nutrientKeys = Object.keys(nutrients) as Nutrient[];
