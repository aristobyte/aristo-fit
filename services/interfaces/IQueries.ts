import type { Nutrient } from "@/types";

export interface IQueries {
  readonly addSession: string;
  readonly schema: string;
  readonly columns: string;
  addNutrient(key: Nutrient): string;
  readonly log: {
    readonly read: string;
    readonly recentFoods: string;
    readonly upsertMetric: string;
  };
  readonly achievements: { readonly read: string; readonly save: string };
  readonly options: { readonly read: string; readonly save: string };
  readonly theme: {
    readonly read: string;
    readonly save: string;
  };
  readonly profile: {
    readonly saveName: string;
    readonly readSelection: string;
    readonly saveSelection: string;
  };
}
