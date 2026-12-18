import type { Content, ContentPath } from "@/content";
import type { EntryKind, Nutrient } from "./log";
import type { Palette } from "./theme";
import type { DailyTargets, MealSlot, PlanType } from "./plan";
import type { FoodTable, RecipeDefinition } from "./recipe";

export interface Field<Key extends string = string> {
  key: Key;
  label: ContentPath;
  options: readonly string[];
  labels?: Readonly<Record<string, ContentPath>>;
  unit?: ContentPath;
  radio?: boolean;
}

type QuestionKey = {
  [Page in keyof Content]: Content[Page] extends { title: string; intro: string }
    ? Exclude<keyof Content[Page], "title" | "intro">
    : never;
}[keyof Content] &
  string;

export type Choices = Partial<Record<QuestionKey | keyof DailyTargets, string>>;
export interface QuestionPage {
  title: ContentPath;
  intro: ContentPath;
  fields: readonly Field<QuestionKey>[];
}
export type TargetFields = readonly Field<keyof DailyTargets>[];

export interface AppConfig {
  readonly goals: readonly PlanType[];
  readonly meals: readonly MealSlot[];
  readonly legacyTargets: DailyTargets;
  readonly nutrientKeys: readonly Nutrient[];
  readonly logMeals: readonly Exclude<EntryKind, "exercise">[];
  readonly planColors: Readonly<Record<PlanType, keyof Palette>>;
  readonly nutrientColors: Readonly<Record<Nutrient, keyof Palette>>;
  readonly pages: readonly QuestionPage[];
  readonly targetFields: TargetFields;
  readonly foods: FoodTable;
  readonly recipes: readonly RecipeDefinition[];
}
