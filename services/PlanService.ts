import { Utils } from "./Utils";
import { Constants } from "./Constants";
import type { Profile, MealSlot, PlanType, DailyTargets, Guidance } from "@/types";
import { currentProfile } from "@/data";
import { ConfigService } from "./ConfigService";
import { ProfileService } from "./ProfileService";
import type { IPlanService } from "./interfaces";

export const PlanService = class PlanService {
  static createPlan(
    type: PlanType,
    targets: DailyTargets,
    guidance: Guidance = [],
    slots: readonly MealSlot[] = ConfigService.defaults.meals,
  ) {
    const calories = Utils.allocateMealShares(targets.calories, 3, slots);
    const protein = Utils.allocateMealShares(targets.protein, 4, slots);
    const schedule = slots.map(
      ([name, weekday, weekend], index) =>
        [name, weekday, weekend, calories[index], protein[index]] as const,
    );
    return { ...targets, type, schedule, guidance };
  }

  static readonly recomposition = PlanService.createPlan(
    Constants.PlanIds.RECOMPOSITION,
    ConfigService.defaults.legacyTargets,
  );

  static resolvePlan(
    selection: Pick<Profile, "plan" | "targets" | "guidance">,
    slots: readonly MealSlot[] = ConfigService.defaults.meals,
  ) {
    if (selection.targets) {
      return PlanService.createPlan(selection.plan, selection.targets, selection.guidance, slots);
    }
    return undefined;
  }

  static localProfile(): Profile | undefined {
    const saved = currentProfile as Partial<Profile>;
    if (!saved.plan || !ConfigService.defaults.goals.includes(saved.plan)) return undefined;
    const legacy = saved.plan === Constants.PlanIds.RECOMPOSITION && !saved.targets;
    return ProfileService.upgradeProfile({
      ...saved,
      plan: saved.plan,
      answers: saved.answers ?? {},
      targets: saved.targets ?? (legacy ? ConfigService.defaults.legacyTargets : undefined),
      defaultGuidance: saved.defaultGuidance ?? (legacy && !saved.guidance),
    });
  }
} satisfies IPlanService;
