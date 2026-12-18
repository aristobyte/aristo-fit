import type { Content } from "@/content";
import type { Recipe, RecipeDefinition, FoodTable } from "@/types";

export interface IRecipeService {
  localize(recipe: RecipeDefinition, content: Content, foods?: FoodTable): Recipe;
}
