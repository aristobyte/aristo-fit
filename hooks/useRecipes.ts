import { useMemo } from "react";
import { RecipeService } from "@/services";
import { useConfig } from "./useConfig";
import { useContent } from "./useContent";

export function useRecipes() {
  const { recipes, foods } = useConfig();
  const content = useContent();
  return useMemo(
    function () {
      return recipes.map(function (recipe) {
        return RecipeService.localize(recipe, content, foods);
      });
    },
    [recipes, foods, content],
  );
}
