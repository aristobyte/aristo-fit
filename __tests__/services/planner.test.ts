import { ConfigService, PlanService, PlanningService, RecipeService } from "@/services";

import { EN_GB } from "@/content";
import type { Profile } from "@/types";

const profile: Profile = {
  age: 26,
  weight: 101,
  goal: 80,
  height: 185,
  sex: "male",
  answers: {},
  plan: "recomposition",
  choices: { sessions: "3", activity: "seated", duration: "90" },
};
const recipes = ConfigService.defaults.recipes.map((recipe) => RecipeService.localize(recipe, EN_GB));
test("automatic ranges reflect goals, frequency, measurements and exclusions", () => {
  const resolve = (overrides: Partial<Profile> = {}) =>
    PlanService.resolvePlan({ ...profile, ...overrides });
  const plan = resolve()!;
  expect(plan.range![0]).toBeLessThan(plan.calories);
  expect(plan.range![1]).toBeGreaterThan(plan.calories);
  expect(resolve({ plan: "fatLoss" })!.calories).toBeLessThan(plan.calories);
  expect(resolve({ choices: { sessions: "0" } })!.calories).toBeLessThan(plan.calories);
  expect(resolve({ goal: 101 })!.calories).toBeGreaterThan(plan.calories);
  for (const p of [
    { age: 16 },
    { weight: undefined },
    { goal: 44 },
    { sex: "undisclosed" },
    { choices: { health: "yes" } },
    { modes: { recomposition: "off" as const } },
  ])
    expect(resolve(p)).toBeUndefined();
  expect(resolve({ targets: ConfigService.defaults.legacyTargets })!.calories).toBe(2500);
});
test("meal portions sum to target for 3, 4 and 5 meals, with dietary exclusions", () => {
  for (const [meals, count] of [
    ["large", 3],
    ["either", 4],
    ["frequent", 5],
  ] as const) {
    const p = { ...profile, choices: { meals, diet: "vegetarian" } };
    const plan = PlanService.resolvePlan(p)!;
    expect(plan.schedule).toHaveLength(count);
    for (const day of [1, 28, 29, 30, 31]) {
      const portions = plan.schedule.map((slot) => {
        const [recipe] = PlanningService.meals(p, plan, slot, day, recipes);
        expect(recipe).toBeDefined();
        expect(
          recipe.ingredients.every(
            (i) =>
              !["chicken", "turkey", "beef", "salmon", "tuna", "prawns", "trout", "steak"].includes(
                i.key,
              ),
          ),
        ).toBe(true);
        expect(
          PlanningService.meals({ ...profile, choices: { allergies: "yes" } }, plan, slot, day, recipes),
        ).toEqual([]);
        return PlanningService.portion(recipe, slot[3]);
      });
      expect(portions.reduce((sum, r) => sum + r.defaults.value, 0)).toEqual(plan.calories);
    }
  }
});
test("uses a full plant-based rotation when individual meal categories have no vegan recipes", () => {
  const p = { ...profile, choices: { diet: "vegan", meals: "frequent" } };
  const plan = PlanService.resolvePlan(p)!;
  const meals = plan.schedule.map((slot) => PlanningService.meals(p, plan, slot, 1, recipes)[0]);
  expect(new Set(meals.map((meal) => meal.id)).size).toBe(5);
  expect(
    meals.every((meal) =>
      meal.ingredients.every(
        (i) => !["milk", "egg", "butter", "honey", "beef", "chicken", "tuna", "salmon"].includes(i.key),
      ),
    ),
  ).toBe(true);
});

test("lift suggestions respond to relative load and rep density without treating load as body weight", () => {
  const lift = PlanningService.session("curl-0");
  const estimate = (load: string, minutes = "") =>
    PlanningService.burn({ ...lift, load, minutes }, 101)!;
  expect(estimate("")).toBe(29);
  expect(estimate("0")).toBe(estimate(""));
  expect(estimate("26")).toBeGreaterThan(estimate("10"));
  expect(estimate("26", "10")).toBeGreaterThan(estimate("10", "10"));
  expect(estimate("26,5")).toEqual(estimate("26.5"));
  expect(estimate("99999")).toBeLessThanOrEqual(51);
  expect(estimate("-5")).toBeUndefined();
  expect(PlanningService.burn({ ...lift, load: "26" })).toBeUndefined();
  expect(PlanningService.burn({ ...lift, load: "26", mode: "body" }, 101)).toEqual(
    PlanningService.burn({ ...lift, mode: "body" }, 101),
  );
});

test.each(["bike-0", "erg-0", "stairs-0", "elliptical-0", "run-0", "treadmill-0", "reach-0"])(
  "%s estimates scale with duration and reject an invalid weight or duration",
  (id) => {
    const session = PlanningService.session(id, 30);
    const kcal = PlanningService.burn(session, 80)!;
    expect(kcal).toBeGreaterThan(0);
    expect(PlanningService.burn({ ...session, minutes: "60" }, 80)).toBeCloseTo(kcal * 2, 0);
    for (const minutes of ["0", "-1", "1441", "bad"])
      expect(PlanningService.burn({ ...session, minutes }, 80)).toBeUndefined();
    for (const weight of [0, -5, Infinity, NaN])
      expect(PlanningService.burn(session, weight)).toBeUndefined();
  },
);

test("reads saved sessions and recovers a usable default on malformed legacy data", () => {
  const lift = { ...PlanningService.session("pulldown-1"), load: "60", estimated: true };
  expect(PlanningService.session(undefined, undefined, JSON.stringify(lift))).toEqual(lift);
  for (const raw of ["null", "{", "{}", '{"mode":"body","sets":3}'])
    expect(PlanningService.session("run-0", 12, raw)).toEqual(PlanningService.session("run-0", 12));
});

test.each([{ allergies: "yes" }, { diet: "other" }])(
  "avoids recommendations for unsupported dietary answers %j",
  (choices) => {
    const p = { ...profile, choices };
    const plan = PlanService.resolvePlan(p)!;
    for (const slot of plan.schedule)
      expect(PlanningService.meals(p, plan, slot, 1, recipes)).toEqual([]);
  },
);

test("strength estimates use rep tempo when no duration is supplied", () => {
  const lift = PlanningService.session("legPress-0");
  expect(PlanningService.burn(lift, 80)).toBe(23);
  expect(PlanningService.burn({ ...lift, reps: "20" }, 80)).toBeGreaterThan(23);
});
test("fixed-bar exercises use bodyweight repetitions or timed holds and preserve barbell lifting", () => {
  expect(PlanningService.session("pullBarCoreRaise-1").mode).toBe("body");
  expect(PlanningService.session("pullBarFrontLever-0")).toMatchObject({
    mode: "stretch",
    minutes: "0.5",
  });
  expect(PlanningService.session("barRow-0").mode).toBe("lift");
});
