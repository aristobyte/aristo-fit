import type { ImageSourcePropType } from "react-native";
import type { Content } from "@/content";

export type Food = keyof Content["ingredients"];
export type FoodValues = readonly [
  kcal: number,
  protein: number,
  carbs: number,
  fat: number,
  fibre: number,
];
export type FoodTable = Readonly<Record<Food, FoodValues>>;
export interface RecipeDefinition {
  minutes: number;
  id: keyof Content["recipes"];
  kind: keyof Content["categories"];
  amounts: Partial<Record<Food, number>>;
  safety?: keyof Content["library"]["safety"];
}

export interface Recipe {
  id: RecipeDefinition["id"];
  kind: RecipeDefinition["kind"];
  name: string;
  duration: string;
  minutes: number;
  steps: readonly string[];
  images: readonly ImageSourcePropType[];
  ingredients: readonly { key: Food; label: string; grams: number }[];
  safety?: string;
  defaults: {
    name: string;
    value: number;
    protein: number;
    carbs: number;
    fat: number;
    fibre: number;
  };
}
