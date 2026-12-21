import { ConfigService, Constants, PlanningService, PlanService, RecipeService } from "@/services";
import { EN_GB } from "@/content";
const { recomposition } = PlanService;
const recipes = ConfigService.defaults.recipes.map((item) => RecipeService.localize(item, EN_GB));

test("covers every planned meal with weights, instructions and nutritional estimates", () => {
  expect(new Set(recipes.map((item) => item.name)).size).toBe(304);
  expect(new Set(recipes.map((item) => item.id)).size).toBe(304);
  expect(recomposition.schedule.reduce((sum, slot) => sum + slot[3], 0)).toBe(recomposition.calories);
  expect(recomposition.schedule.reduce((sum, slot) => sum + slot[4], 0)).toBe(recomposition.protein);
  for (const recipe of recipes) {
    expect(recipe.images).toHaveLength(1);
    expect(recipe.images[0]).toBeDefined();
    expect(recipe.minutes).toBeGreaterThan(0);
    expect(recipe.name.length).toBeLessThanOrEqual(Constants.LOG_NAME_MAX_LENGTH);
    expect(recipe.steps.length).toBeGreaterThanOrEqual(2);
    expect(recipe.ingredients.every((item) => item.grams > 0)).toBe(true);
    expect(recipe.defaults.value).toBeGreaterThan(200);
    expect(recipe.defaults.protein).toBeGreaterThan(15);
  }
});

test("portions scale grams and nutrients without mutating the catalogue", () => {
  const recipe = recipes[0];
  const before = JSON.parse(JSON.stringify(recipe));
  const doubled = PlanningService.portion(recipe, recipe.defaults.value * 2);
  expect(doubled.defaults.protein).toBe(recipe.defaults.protein * 2);
  expect(doubled.ingredients.map((i) => i.grams)).toEqual(recipe.ingredients.map((i) => i.grams * 2));
  expect(recipe).toEqual(before);
});
