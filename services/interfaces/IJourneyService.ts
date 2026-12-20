import type { Choices, PlanType, TargetFields, Profile } from "@/types";

export interface IJourneyService {
  initialChoices(profile?: Profile, fields?: TargetFields): Choices;
  buildProfile(
    type: PlanType,
    values: Choices,
    withTargets: boolean,
    previous?: Profile,
    fields?: TargetFields,
    automatic?: boolean,
  ): Profile;
}
