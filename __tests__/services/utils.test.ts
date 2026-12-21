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

describe("calendar boundaries", () => {
  test.each([
    [2028, 2, 1, -1, "2028-02-29"],
    [2027, 2, 1, -1, "2027-02-28"],
    [2026, 11, 31, 1, "2027-01-01"],
    [2026, 2, 29, 1, "2026-03-30"],
  ] as const)("shifts from %i/%i/%i by %i local days", (year, month, day, offset, expected) => {
    const source = new Date(year, month, day, 23, 55);
    const shifted = Utils.shiftDate(source, offset);
    expect(Utils.localDayKey(shifted)).toBe(expected);
    expect(shifted.getHours()).toBe(12);
    expect(source.getHours()).toBe(23);
  });
  test("Monday and Sunday of a week that crosses New Year share a start", () => {
    for (let i = 0; i < 7; i++)
      expect(Utils.localDayKey(Utils.weekStart(new Date(2025, 11, 29 + i)))).toBe("2025-12-29");
  });
});

test("food totals ignore exercise and measurements while counting incomplete legacy entries", () => {
  const items: LogEntry[] = [
    { id: 1, kind: "lunch", name: "Eggs", value: 135, protein: 12 },
    { id: 2, kind: "dinner", name: "Toast", value: 90, protein: null },
    { id: 3, kind: "water", name: null, value: 900 },
    { id: 4, kind: "budget", name: null, value: 2200 },
    { id: 5, kind: "exercise", name: "Run", value: 350 },
  ];
  expect(Utils.totalFood(items)).toBe(225);
  expect(Utils.sumEntries(items.filter(Utils.isFoodEntry), "protein")).toBe(12);
  expect(Utils.progress(225, 200)).toBe(1);
  expect(Utils.progress(225, 0)).toBe(0);
  expect(Utils.progress(225, 450)).toBe(0.5);
});

test("SQL fields bind nulls and quoted names separately from values", () => {
  expect(Utils.matchId(12, { 'a"b': null, day: "O'Brien" })).toEqual({
    where: 'id = ? AND "a""b" IS ? AND "day" IS ?',
    values: [12, null, "O'Brien"],
  });
  expect(() => Utils.bindFields({ session: {} })).toThrow("Invalid SQLite value for session");
});

test("gym filters require equipment while general and snack filters support uncategorised items", () => {
  expect(Utils.matchesWorkout({}, "gym")).toBe(false);
  expect(Utils.matchesWorkout({}, "general")).toBe(true);
  expect(Utils.matchesWorkout({ equipment: "bar" }, "gym", "machine")).toBe(false);
  expect(Utils.matchesWorkout({ equipment: "bar" }, "gym", "bar")).toBe(true);
  expect(Utils.matchesMeal("afternoonSnack", "morningSnack")).toBe(true);
  expect(Utils.matchesMeal("lunch", "morningSnack")).toBe(false);
});
