import type { DailyTargets, Profile, Session, Recipe, Plan, MealSlot } from "@/types";
export type Selection = Partial<Profile> & Pick<Profile, "plan">;
export interface IPlanningService {
  targets(profile: Selection): DailyTargets | undefined;
  frequency(profile: Selection): number;
  range(kcal: number): readonly [number, number];
  burn(session: Session, weight?: number): number | undefined;
  session(id?: string, minutes?: number, raw?: string | null): Session;
  training(profile: Selection, day: number): string[];
  meals(profile: Selection, plan: Plan, slot: MealSlot, day: number, recipes: Recipe[]): Recipe[];
  portion(recipe: Recipe, kcal: number): Recipe;
}
