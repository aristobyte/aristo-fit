import type { Choices, TargetFields, PlanType, Profile, DailyTargets } from "@/types";
import type { IJourneyService } from "./interfaces";
import { Utils } from "./Utils";
import { ConfigService } from "./ConfigService";

export const JourneyService = class JourneyService {
  static initialChoices(
    profile?: Profile,
    fields: TargetFields = ConfigService.defaults.targetFields,
  ): Choices {
    const values: Choices = { ...profile?.choices };
    for (const key of ["age", "sex", "height", "weight", "goal"] as const) {
      if (profile?.[key] != null) values[key] = String(profile[key]);
    }
    for (const { key } of fields) {
      if (profile?.targets) values[key] = String(profile.targets[key]);
    }
    return values;
  }

  static buildProfile(
    type: PlanType,
    values: Choices,
    withTargets: boolean,
    previous?: Profile,
    fields: TargetFields = ConfigService.defaults.targetFields,
    automatic?: boolean,
  ): Profile {
    const answers: Profile["answers"] = { ...previous?.answers };
    const choices = { ...values };
    let targets: DailyTargets | undefined;
    if (withTargets) {
      const selected: Partial<DailyTargets> = {};
      for (const { key } of fields) {
        const value = values[key];
        if (value) selected[key] = Number(value);
      }
      if (!Utils.hasAllTargets(selected, ConfigService.defaults.targetFields))
        throw new Error("Missing daily target");
      targets = selected;
    } else {
      for (const { key } of fields) delete choices[key];
    }
    return {
      modes: { ...previous?.modes, [type]: withTargets ? "manual" : automatic ? "auto" : "off" },
      targetsByPlan: {
        ...previous?.targetsByPlan,
        ...(previous ? { [previous.plan]: previous.targets ?? null } : {}),
        [type]: targets ?? null,
      },
      plan: type,
      targets,
      choices,
      defaultGuidance: !!(withTargets && previous?.plan === type && previous.defaultGuidance),
      guidance: withTargets && previous?.plan === type ? previous.guidance : undefined,
      age: values.age ? Number(values.age) : undefined,
      sex: values.sex,
      height: values.height ? Number(values.height) : undefined,
      weight: values.weight ? Number(values.weight) : undefined,
      goal: values.goal ? Number(values.goal) : undefined,
      answers,
    };
  }
} satisfies IJourneyService;
