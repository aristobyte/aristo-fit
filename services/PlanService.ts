import { PlanningService } from "./PlanningService";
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
    selection: Partial<Profile> & Pick<Profile, "plan">,
    slots: readonly MealSlot[] = ConfigService.defaults.meals,
  ) {
    const automatic = !selection.targets && selection.modes?.[selection.plan] !== "off";
    const targets = selection.targets ?? (automatic ? PlanningService.targets(selection) : undefined);
    if (!targets) return;
    const schedule = [...slots];
    const snack = schedule.findIndex((slot) => slot[0] === "afternoonSnack");
    if (snack >= 0 && selection.choices?.meals === "large") schedule.splice(snack, 1);
    if (snack >= 0 && selection.choices?.meals === "frequent") {
      const [, weekday, weekend, kcal, protein] = schedule[snack];
      schedule[snack] = ["afternoonSnack", weekday, weekend, kcal / 2, protein / 2];
      schedule.splice(1, 0, ["morningSnack", "10:00-11:00", "10:30-11:30", kcal / 2, protein / 2]);
    }
    return {
      ...PlanService.createPlan(selection.plan, targets, selection.guidance, schedule),
      automatic,
      range: PlanningService.range(targets.calories),
    };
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
