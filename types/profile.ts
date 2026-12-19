import type { Choices } from "./config";
import type { DailyTargets, Guidance, PlanType } from "./plan";

export interface Profile {
  plan: PlanType;
  targetsByPlan?: Partial<Record<PlanType, DailyTargets | null>>;
  targets?: DailyTargets;
  guidance?: Guidance;
  defaultGuidance?: boolean;
  choices?: Choices;
  age?: number;
  sex?: string;
  height?: number;
  weight?: number;
  goal?: number;
  answers: Record<string, string[]>;
}
