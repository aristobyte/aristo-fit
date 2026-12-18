import type { Constants } from "@/services";
import type { EnumValue } from "./enum";
import type { Content } from "@/content";

export type PlanType = EnumValue<typeof Constants.PlanIds>;
export type MealSlot = readonly [
  kind: keyof Content["categories"],
  weekday: string,
  weekend: string,
  calories: number,
  protein: number,
];
export interface DailyTargets {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fibre: number;
  water: number;
}

export type Guidance = readonly (readonly [string, string])[];
export interface Plan extends DailyTargets {
  type: PlanType;
  schedule: readonly MealSlot[];
  guidance: Guidance;
}
