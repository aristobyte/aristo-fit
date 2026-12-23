import { translations, EN_GB, PL_PL } from "@/content";
import { ConfigService, ContentService, RecipeService, UnitService } from "@/services";
it("preserves every catalogue ID, exercise variant, nutrient amount and logged recipe across languages", () => {
  for (const copy of Object.values(translations)) {
    expect(Object.keys(copy.recipes)).toEqual(Object.keys(EN_GB.recipes));
    expect(Object.keys(copy.ingredients)).toEqual(Object.keys(EN_GB.ingredients));
    for (const key of ["movements", "gymLibrary"] as const) {
      const structure = (c: typeof copy) =>
        c.training[key].map((row) => [
          ...row.slice(0, key === "movements" ? 2 : 3),
          row[row.length - 1].length,
        ]);
      expect(structure(copy)).toEqual(structure(EN_GB));
    }
    const def = ConfigService.defaults.recipes[0];
    const recipe = RecipeService.localize(def, copy);
    expect(recipe.defaults.value).toBe(RecipeService.localize(def, EN_GB).defaults.value);
    expect(ContentService.matchesRecipe(def.id, recipe.name)).toBe(true);
  }
});
it("formats Polish dates, plural forms and energy units", () => {
  const options = { ...ConfigService.defaults.preferences, kilojoules: true };
  const content = PL_PL.measurements(PL_PL, options, (value, key) =>
    UnitService.display(options, key, value),
  );
  expect(content.plan.meal(100, 7)).toBe("418,4 kJ · 7 g białka");
  expect(content.log.date(new Date(2026, 0, 10))).toContain("stycznia");
  expect([1, 2, 12, 22].map(content.extras.resultCount)).toEqual([
    "1 przepis",
    "2 przepisy",
    "12 przepisów",
    "22 przepisy",
  ]);
});

it("keeps recipe titles distinct and preserves duration and numeric instructions per step", () => {
  const numbers = (steps: readonly string[]) => steps.map((step) => step.match(/\d+/g) ?? []);
  const keys = Object.keys(EN_GB.recipes) as (keyof typeof EN_GB.recipes)[];
  for (const copy of Object.values(translations)) {
    expect(new Set(keys.map((k) => copy.recipes[k].name)).size).toBe(keys.length);
    for (const key of keys) {
      const source = EN_GB.recipes[key],
        translated = copy.recipes[key];
      expect(numbers([translated.duration])).toEqual(numbers([source.duration]));
      expect(numbers(translated.steps)).toEqual(numbers(source.steps));
    }
  }
});

it("formats Russian quantities and recipe plural forms", () => {
  const copy = translations["ru-ru"];
  expect(copy.log.water(250)).toBe("250 мл");
  expect(copy.log.calories(78)).toBe("78 ккал");
  expect([1, 2, 5, 11, 21, 22].map(copy.extras.resultCount)).toEqual([
    "1 рецепт", "2 рецепта", "5 рецептов", "11 рецептов", "21 рецепт", "22 рецепта",
  ]);
  expect(copy.recipes.meal1.name).toBe("Яичница-болтунья с творогом и тостом");
});
