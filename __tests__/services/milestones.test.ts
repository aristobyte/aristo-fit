import { ConfigService, RecipeService, Utils } from "@/services";
import { EN_GB } from "@/content";
import type { DailyLogRow } from "@/models";

const { preferences, badges, recipes, legacyTargets } = ConfigService.defaults;
function entry(day: string, kind: DailyLogRow["kind"], value: number): DailyLogRow {
  return {
    day,
    kind,
    id: 1,
    value,
    name: ["weight", "water", "budget"].includes(kind) ? null : kind,
    protein: null,
    carbs: null,
    fibre: null,
    fat: null,
  };
}
it("counts consecutive days once and keeps gaps, workouts and incomplete nutrients separate", () => {
  const data = [
    entry("2026-01-03", "lunch", 300),
    entry("2026-01-02", "exercise", 150),
    entry("2025-12-31", "dinner", 500),
    entry("2026-01-01", "breakfast", 300),
    entry("2026-01-01", "breakfast", 300),
    entry("2026-01-01", "water", 2200),
  ];
  expect(Utils.badgeProgress(data, preferences, undefined, legacyTargets)).toMatchObject({
    streak: 2,
    days: 3,
    meals: 4,
    workouts: 1,
    months: 2,
    water: 1,
    breakfast: 1,
    regular: 0,
    complete: 0,
    calories: 0,
    protein: 0,
  });
});
it("respects carried calorie targets and does not award missing macros", () => {
  const day = "2026-02-02";
  const rows = [
    entry("2026-01-31", "budget", 2100),
    ...(["breakfast", "lunch", "dinner"] as const).map((kind) => ({
      ...entry(day, kind, 700),
      protein: 55,
    })),
    entry(day, "water", 2100),
  ];
  expect(Utils.badgeProgress(rows, preferences, undefined, legacyTargets)).toMatchObject({
    calories: 1,
    protein: 1,
    carbs: 0,
    regular: 1,
    balance: 1,
  });
  expect(Utils.badgeProgress(rows.slice(0, 2), preferences, undefined, legacyTargets).calories).toBe(0);
});
it("caps weight milestones at the selected goal and counts a personal rating", () => {
  const entries = [entry("2026-01-01", "weight", 91), entry("2026-02-12", "weight", 77)];
  expect(Utils.badgeProgress(entries, preferences).loss).toBe(0);
  const progress = Utils.badgeProgress(
    entries,
    { ...preferences, rating: 3 },
    { plan: "fatLoss", goal: 81, answers: {} },
  );
  expect(progress).toMatchObject({ weights: 2, loss: 10, goal: 1, rating: 1 });
  expect(badges.flatMap((b) => b.goals).length).toBeGreaterThanOrEqual(80);
  expect(new Set(badges.map((b) => b.key)).size).toBe(badges.length);
  for (const group of badges) expect(progress[group.key]).toBeGreaterThanOrEqual(0);
});
it("combines shopping quantities without changing the saved recipes", () => {
  const meal = RecipeService.localize(recipes[0], EN_GB);
  const list = Utils.shoppingList([meal, meal]);
  expect(list).toHaveLength(meal.ingredients.length);
  for (const item of meal.ingredients)
    expect(list.find((i) => i.key === item.key)?.grams).toBe(item.grams * 2);
});
