import { EN_GB } from "@/content";
import { ConfigService, RecipeService, Utils } from "@/services";
import type { LogEntry } from "@/types";

test("formats the calendar day in local time", () => {
  expect(Utils.localDayKey(new Date(2026, 0, 3, 0, 1))).toBe("2026-01-03");
  expect(Utils.localDayKey(new Date(2026, 11, 31, 23, 59))).toBe("2026-12-31");
});

test("accepts decimal commas only for measurements with decimal precision", () => {
  expect(Utils.parseLogNumber(" 80,25 ", true)).toBe(80.25);
  expect(Utils.parseLogNumber("80.25", true)).toBe(80.25);
  expect(Utils.parseLogNumber("0", false)).toBe(0);
  expect(Utils.parseLogNumber("1.234", true)).toBeUndefined();
  expect(Utils.parseLogNumber("80,25", false)).toBeUndefined();
  expect(Utils.parseLogNumber("", false)).toBeUndefined();
});

test("replaces a carried-over budget and keeps distinct meals of the same kind", () => {
  const prior: LogEntry = { id: 1, kind: "budget", name: null, value: 2100 };
  const lunch: LogEntry = { id: 2, kind: "lunch", name: "Eggs", value: 150 };
  const budget = { ...prior, id: 3, value: 2400 };
  const original = [prior, lunch];
  const updated = Utils.upsertLogEntry(original, budget);
  expect(updated).toEqual([budget, lunch]);
  expect(original).toEqual([prior, lunch]);
  const second = { ...lunch, id: 4, name: "Toast" };
  expect(Utils.upsertLogEntry(updated, second)).toEqual([budget, lunch, second]);
});

test("searches ingredients across categories and restores category filtering for a blank query", () => {
  const { recipes } = ConfigService.defaults;
  const meals = recipes.map((recipe) => RecipeService.localize(recipe, EN_GB));
  const eggMeals = Utils.filterRecipes(meals, "dinner", "  EGGS  ");
  expect(eggMeals).toContain(meals[0]);
  expect(Utils.filterRecipes(meals, "dinner", " ")).toEqual(
    meals.filter((meal) => meal.kind === "dinner"),
  );
});

test("generates inclusive ranges with positive steps", () => {
  expect(Utils.range(5, 15, 5)).toEqual(["5", "10", "15"]);
  expect(() => Utils.range(1, 2, 0)).toThrow(RangeError);
});
