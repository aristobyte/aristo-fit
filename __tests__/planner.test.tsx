import "react-native-gesture-handler/jestSetup";
import { renderHook, act } from "@testing-library/react-native";
import { ConfigService, PlanService, PlanningService, RecipeService } from "@/services";
import { useExercises, useLogEditor } from "@/hooks";
import { EN_GB } from "@/content";
import type { Profile } from "@/types";

jest.mock("@gorhom/bottom-sheet", () => ({}));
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
test("all scheduled IDs exist, sessions are spaced and the calendar restarts each month", () => {
  const library = renderHook(() => useExercises()).result.current;
  const ids = new Set(library.map((x) => x.id));
  expect(ids.size).toBe(library.length);
  expect(library.filter((x) => x.equipment === "machine").length).toBeGreaterThan(70);
  for (const plan of ConfigService.defaults.goals)
    for (let sessions = 0; sessions <= 7; sessions++) {
      const p = { ...profile, plan, choices: { sessions: String(sessions) } };
      const days = Array.from({ length: 31 }, (_, i) => PlanningService.training(p, i + 1));
      for (let d = 0; d < 28; d += 7)
        expect(days.slice(d, d + 7).filter((x) => x.length)).toHaveLength(sessions);
      expect(days.flat().every((id) => ids.has(id))).toBe(true);
      for (const month of [1, 2, 3, 11]) {
        const next = new Date(2028, month + 1, 1, 12);
        expect(PlanningService.training(p, next.getDate())).toEqual(days[0]);
      }
    }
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
test("strength estimates use elapsed time or rep tempo, running uses pace and manual calories win", () => {
  const lift = PlanningService.session("legPress-0");
  expect(PlanningService.burn(lift, 80)).toBe(23);
  expect(PlanningService.burn({ ...lift, reps: "20" }, 80)).toBeGreaterThan(23);
  const editor = {
    kind: "exercise",
    named: true,
    exerciseId: "run-0",
    defaults: { value: 0, name: "Run" },
  } as const;
  const save = jest.fn();
  const { result } = renderHook(() => useLogEditor({ editor, dayWeight: 80, save, remove: jest.fn() }));
  act(() => result.current.reset(editor));
  act(() => result.current.setSession((old) => ({ ...old, minutes: "30", distance: "4" })));
  expect(result.current.value).toBe("");
  expect(result.current.suggested).toBe("340");
  act(() => result.current.saveEntry(jest.fn()));
  expect(save.mock.calls[0][0].value).toBe(340);
  act(() => result.current.reset(editor));
  act(() => result.current.setValue("202"));
  act(() => result.current.saveEntry(jest.fn()));
  expect(save.mock.calls[1][0].value).toBe(202);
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

test("the editable suggestion changes with load and saves the manual override when present", () => {
  const editor = {
    kind: "exercise",
    named: true,
    exerciseId: "curl-0",
    defaults: { value: 0, name: "Biceps curl" },
  } as const;
  const save = jest.fn();
  const { result } = renderHook(() => useLogEditor({ editor, dayWeight: 101, save, remove: jest.fn() }));
  act(() => result.current.reset(editor));
  const baseline = result.current.suggested;
  act(() => result.current.setSession((old) => ({ ...old, load: "26" })));
  expect(Number(result.current.suggested)).toBeGreaterThan(Number(baseline));
  expect(result.current.value).toBe("");
  act(() => result.current.saveEntry(jest.fn()));
  expect(save.mock.calls[0][0].value).toBe(Number(result.current.suggested));
  act(() => result.current.reset(editor));
  act(() => result.current.setValue("42"));
  act(() => result.current.setSession((old) => ({ ...old, load: "50" })));
  act(() => result.current.saveEntry(jest.fn()));
  expect(save.mock.calls[1][0].value).toBe(42);
});
