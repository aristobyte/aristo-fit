import type { Food, RecipeDefinition } from "@/types";
import type { IRecipeService } from "./interfaces";
import type { Content } from "@/content";
import { ConfigService } from "./ConfigService";
import { Utils } from "./Utils";

export const RecipeService = class RecipeService {
  static localize(
    { id, kind, amounts, safety, minutes }: RecipeDefinition,
    content: Content,
    foods = ConfigService.defaults.foods,
  ) {
    const ingredients = (Object.keys(amounts) as Food[]).map((key) => ({
      key,
      label: content.ingredients[key],
      grams: amounts[key]!,
    }));
    const copy = content.recipes[id];
    return {
      id,
      kind,
      minutes,
      ...copy,
      images: [Utils.getImage(id)],
      ingredients,
      safety: safety && content.library.safety[safety],
      defaults: {
        name: copy.name,
        ...Utils.recipeNutrition(ingredients, foods),
      },
    };
  }
} satisfies IRecipeService;
