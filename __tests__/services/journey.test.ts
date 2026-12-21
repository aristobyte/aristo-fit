import { ConfigService, JourneyService, PlanService, PlanningService } from "@/services";
import type { Choices, Profile } from "@/types";

const measurements: Choices = {
  age: "32",
  height: "177",
  weight: "76.5",
  goal: "74",
  sex: "male",
  sessions: "4",
};
const targets = ConfigService.defaults.legacyTargets;
const manual: Profile = {
  plan: "maintenance",
  choices: { ...measurements, weight: "80" },
  weight: 76.5,
  answers: { Notes: ["Personal"] },
  targets,
  modes: { maintenance: "manual" },
};

test("manual targets survive editing and switching to an automatic plan without leaking to that plan", () => {
  const values = JourneyService.initialChoices(manual);
  expect(values.weight).toBe("76.5");
  const updated = JourneyService.buildProfile("maintenance", values, true, manual);
  expect(updated.targets).toEqual(targets);
  const next = JourneyService.buildProfile("fatLoss", values, false, updated, undefined, true);
  expect(next.modes).toMatchObject({ maintenance: "manual", fatLoss: "auto" });
  expect(next.targetsByPlan).toEqual({ maintenance: targets, fatLoss: null });
  expect(next.choices).toEqual(measurements);
  expect(next.answers).toEqual(manual.answers);
  expect(PlanService.resolvePlan(next)?.automatic).toBe(true);
  expect(values.calories).toBe(String(targets.calories));
  expect(manual.choices?.weight).toBe("80");
});
test("explicitly disabling targets overrides a complete automatic profile", () => {
  const profile = JourneyService.buildProfile("maintenance", measurements, false);
  expect(PlanningService.targets(profile)).toBeDefined();
  expect(PlanService.resolvePlan(profile)).toBeUndefined();
});
test.each(ConfigService.defaults.targetFields.map((f) => f.key))(
  "manual targets require finite %s",
  (key) => {
    const choices = JourneyService.initialChoices(manual);
    delete choices[key];
    expect(() => JourneyService.buildProfile("maintenance", choices, true)).toThrow(
      "Missing daily target",
    );
    choices[key] = "NaN";
    expect(() => JourneyService.buildProfile("maintenance", choices, true)).toThrow(
      "Missing daily target",
    );
  },
);
test.each(["-1", "1.5", "8", "unknown"])(
  "invalid session count %s falls back to the plan",
  (sessions) => {
    expect(PlanningService.frequency({ plan: "endurance", choices: { sessions } })).toBe(4);
    expect(PlanningService.frequency({ plan: "fatLoss", choices: { sessions } })).toBe(3);
  },
);
