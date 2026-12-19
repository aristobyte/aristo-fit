import type { Preferences, DailyTargets } from "@/types";
export type Quantity = keyof DailyTargets;
export interface IUnitService {
  factor(options: Preferences, key: Quantity): number;
  display(options: Preferences, key: Quantity, value: number): number;
  parse(options: Preferences, key: Quantity, text: string): number | undefined;
}
