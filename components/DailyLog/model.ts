import type { EntryKind, LogEntry, LogKind } from "./logStorage";

export const titles: Record<LogKind, string> = {
  budget: "Daily calorie target",
  weight: "Weight",
  water: "Water",
  exercise: "Exercise",
  breakfast: "Breakfast",
  morningSnack: "Morning snacks",
  lunch: "Lunch",
  afternoonSnack: "Afternoon snacks",
  dinner: "Dinner",
};

export const meals: EntryKind[] = [
  "breakfast", "morningSnack", "lunch", "afternoonSnack", "dinner",
];

export const number = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 });

export type Editor = {
  kind: LogKind;
  named: boolean;
  entry?: LogEntry;
  defaults?: Pick<LogEntry, "name" | "value">;
};

export function totalFood(entries: LogEntry[]) {
  return entries.reduce(
    (sum, entry) => entry.name !== null && entry.kind !== "exercise" ? sum + entry.value : sum,
    0,
  );
}
