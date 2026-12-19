import type { DailyLogRow } from "@/models";
import type {
  BadgeKey,
  Preferences,
  Profile,
  PlanType,
  LogEntry,
  LogDay,
  Nutrient,
  MealSlot,
  TargetFields,
  DailyTargets,
  FoodTable,
  Recipe,
  UserModel,
  ThemeMode,
} from "@/types";
import type { ReactElement } from "react";
import type { ImageSourcePropType } from "react-native";
import type { SQLiteBindValue } from "expo-sqlite";
import type { images } from "@/assets";
import type { IconPropsType } from "@/icons";

export interface IUtils {
  badgeProgress(
    rows: readonly DailyLogRow[],
    options: Preferences,
    profile?: Profile,
    plan?: DailyTargets,
  ): Record<BadgeKey, number>;
  range(from: number, to: number, step?: number): string[];
  localDayKey(date: Date): string;
  shiftDate(date: Date, days: number): Date;
  weekStart(date: Date): Date;
  today(): LogDay;
  localUser(displayName: string): UserModel;
  parseLogNumber(input: string, allowDecimals: boolean): number | undefined;
  upsertLogEntry(entries: readonly LogEntry[], saved: LogEntry): LogEntry[];
  isLoggedEntry(entry: Pick<LogEntry, "kind" | "value">): boolean;
  isFoodEntry(entry: LogEntry): boolean;
  sumEntries(entries: readonly LogEntry[], key?: Nutrient | "value"): number;
  totalFood(entries: readonly LogEntry[]): number;
  progress(value: number, target?: number): number;
  hasAllTargets(values: Partial<DailyTargets>, fields: TargetFields): values is DailyTargets;
  allocateMealShares(total: number, column: 3 | 4, slots: readonly MealSlot[]): number[];
  recipeNutrition(
    ingredients: Recipe["ingredients"],
    foods: FoodTable,
  ): Omit<Recipe["defaults"], "name">;
  shoppingList(recipes: readonly Recipe[]): Recipe["ingredients"];
  matchesMeal(kind: string, filter: string): boolean;
  matchesWorkout(
    item: { group?: string; equipment?: string },
    type: string,
    equipment?: string,
  ): boolean;
  filterRecipes(recipes: readonly Recipe[], category: Recipe["kind"] | "all", query: string): Recipe[];
  quoteIdentifier(name: string): string;
  bindFields(record: Record<string, unknown>): [string, SQLiteBindValue][];
  matchId(id: number, scope: Record<string, unknown>): { where: string; values: SQLiteBindValue[] };
  getImage(key: keyof typeof images): ImageSourcePropType;
  renderIcon(screenKey: string, props: IconPropsType): ReactElement | null;
  renderIllustration(type: PlanType): ReactElement;
  themeTone(mode: ThemeMode, color: string): string;
  mix(from: string, to: string, amount: number): string;
  lighten(color: string, amount: number): string;
  darken(color: string, amount: number): string;
}
