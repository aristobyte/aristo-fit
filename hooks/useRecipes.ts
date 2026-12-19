import { useMemo, useContext } from "react";
import { RecipeService } from "@/services";
import { useConfig } from "./useConfig";
import { ContentContext } from "@/context";

export function useRecipes(ids?: readonly string[]) {
  const { recipes, foods } = useConfig();
  const content = useContext(ContentContext);
  return useMemo(
    function () {
      return (ids ? recipes.filter((recipe) => ids.includes(recipe.id)) : recipes).map(
        function (recipe) {
          return RecipeService.localize(recipe, content, foods);
        },
      );
    },
    [recipes, foods, content, ids],
  );
}
