import type { Plan, PlanType, Profile, Guidance, DailyTargets, MealSlot } from "@/types";

export interface IPlanService {
  readonly recomposition: Plan;
  createPlan(
    type: PlanType,
    targets: DailyTargets,
    guidance?: Guidance,
    slots?: readonly MealSlot[],
  ): Plan;
  resolvePlan(
    selection: Partial<Profile> & Pick<Profile, "plan">,
    slots?: readonly MealSlot[],
  ): Plan | undefined;
  localProfile(): Profile | undefined;
}
