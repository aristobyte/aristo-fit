import type { ReactElement } from "react";
import type { ImageSourcePropType } from "react-native";
import type { SQLiteBindValue } from "expo-sqlite";
import { images } from "@/assets";
import { Icons, type IconPropsType } from "@/icons";
import { Illustrations } from "@/illustrations";
import type {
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
import { Constants } from "./Constants";
import type { IUtils } from "./interfaces";

export const Utils = class Utils {
  static range(from: number, to: number, step = 1) {
    if (!Number.isFinite(step) || step <= 0) throw new RangeError("Step must be positive.");
    return Array.from({ length: Math.floor((to - from) / step) + 1 }, function (_, i) {
      return String(from + i * step);
    });
  }

  static localDayKey(date: Date) {
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
  }

  static today(): LogDay {
    const date = new Date();
    return { date, key: Utils.localDayKey(date) };
  }

  static localUser(displayName: string): UserModel {
    return { id: Constants.LOCAL_USER_ID, type: "user", displayName, imageURL: "" };
  }

  static parseLogNumber(input: string, allowDecimals: boolean) {
    const raw = input.trim().replace(",", ".");
    const amount = Number(raw);
    const valid = allowDecimals
      ? /^\d+(?:\.\d{1,2})?$/.test(raw) && Number.isFinite(amount)
      : /^\d+$/.test(raw) && Number.isSafeInteger(amount);
    return valid ? amount : undefined;
  }

  static upsertLogEntry(entries: readonly LogEntry[], saved: LogEntry) {
    const index = entries.findIndex(function (item) {
      return item.id === saved.id || (saved.name === null && item.kind === saved.kind);
    });
    if (index === -1) return [...entries, saved];
    const next = entries.slice();
    next[index] = saved;
    return next;
  }

  static isFoodEntry(entry: LogEntry) {
    return entry.name !== null && entry.kind !== Constants.EntryKinds.EXERCISE;
  }

  static sumEntries(entries: readonly LogEntry[], key: Nutrient | "value" = "value") {
    return entries.reduce(function (total, entry) {
      return total + (entry[key] ?? 0);
    }, 0);
  }

  static totalFood(entries: readonly LogEntry[]) {
    return Utils.sumEntries(entries.filter(Utils.isFoodEntry));
  }

  static progress(value: number, target?: number) {
    return target ? Math.min(value / target, 1) : 0;
  }

  static hasAllTargets(values: Partial<DailyTargets>, fields: TargetFields): values is DailyTargets {
    return fields.every(function ({ key }) {
      return Number.isFinite(values[key]);
    });
  }

  static allocateMealShares(total: number, column: 3 | 4, slots: readonly MealSlot[]) {
    const weight = slots.reduce(function (sum, meal) {
      return sum + meal[column];
    }, 0);
    let cumulative = 0;
    let allocated = 0;
    return slots.map(function (meal) {
      cumulative += meal[column];
      const next = cumulative === weight ? total : Math.round((total * cumulative) / weight);
      const portion = next - allocated;
      allocated = next;
      return portion;
    });
  }

  static recipeNutrition(ingredients: Recipe["ingredients"], foods: FoodTable) {
    const totals = [0, 0, 0, 0, 0];
    for (const { key, grams } of ingredients) {
      foods[key].forEach(function (value, index) {
        totals[index] += (value * grams) / 100;
      });
    }
    const [value, protein, carbs, fat, fibre] = totals.map(Math.round);
    return { value, protein, carbs, fat, fibre };
  }

  static filterRecipes(recipes: readonly Recipe[], category: Recipe["kind"], query: string) {
    const term = query.trim().toLowerCase();
    return recipes.filter(function (meal) {
      if (!term) return meal.kind === category;
      return (
        meal.name.toLowerCase().includes(term) ||
        meal.ingredients.some(function (item) {
          return item.label.toLowerCase().includes(term);
        })
      );
    });
  }

  static quoteIdentifier(name: string) {
    return `"${name.replaceAll('"', '""')}"`;
  }

  static bindFields(record: Record<string, unknown>) {
    return Object.entries(record).map(function ([column, value]): [string, SQLiteBindValue] {
      if (
        value === null ||
        typeof value === "string" ||
        typeof value === "number" ||
        typeof value === "boolean" ||
        value instanceof Uint8Array
      ) {
        return [Utils.quoteIdentifier(column), value];
      }

      throw new Error(`Invalid SQLite value for ${column}.`);
    });
  }

  static matchId(id: number, scope: Record<string, unknown>) {
    const conditions = ["id = ?"];
    const values: SQLiteBindValue[] = [id];

    for (const [column, value] of Utils.bindFields(scope)) {
      conditions.push(`${column} IS ?`);
      values.push(value);
    }

    return { where: conditions.join(" AND "), values };
  }

  static getImage(key: keyof typeof images): ImageSourcePropType {
    return images[key];
  }

  static renderIcon(screenKey: string, props: IconPropsType) {
    switch (screenKey) {
      case Constants.Screens.DASHBOARD:
        return <Icons.Dashboard {...props} />;
      case Constants.Screens.LOG:
        return <Icons.Salad {...props} />;
      case Constants.Screens.ADD:
        return <Icons.CirclePlus {...props} />;
      case Constants.Screens.GOALS:
        return <Icons.Crown {...props} />;
      case Constants.Screens.DISCOVER:
        return <Icons.Map {...props} />;
      default:
        return null;
    }
  }

  static renderIllustration(type: PlanType): ReactElement {
    switch (type) {
      case Constants.PlanIds.FAT_LOSS:
        return <Illustrations.FatLoss />;
      case Constants.PlanIds.MUSCLE_GAIN:
        return <Illustrations.MuscleGain />;
      case Constants.PlanIds.RECOMPOSITION:
        return <Illustrations.Recomposition />;
      case Constants.PlanIds.MAINTENANCE:
        return <Illustrations.Maintenance />;
      case Constants.PlanIds.ENDURANCE:
        return <Illustrations.Endurance />;
      default:
        throw new Error(`Unknown plan ID: ${type}`);
    }
  }

  static themeTone(mode: ThemeMode, color: string) {
    return mode === Constants.Themes.DARK ? color : Utils.darken(color, 0.49);
  }

  static mix(from: string, to: string, amount: number) {
    const hex = /^#[0-9a-f]{6}$/i;
    if (!hex.test(from) || !hex.test(to) || !Number.isFinite(amount)) {
      throw new TypeError("Expected two #RRGGBB colours and a finite fraction.");
    }
    const ratio = Math.max(0, Math.min(1, amount));
    let result = "#";
    for (const offset of [1, 3, 5]) {
      const start = parseInt(from.slice(offset, offset + 2), 16);
      const end = parseInt(to.slice(offset, offset + 2), 16);
      result += Math.round(start + (end - start) * ratio)
        .toString(16)
        .padStart(2, "0");
    }
    return result;
  }

  static lighten(color: string, amount: number) {
    return Utils.mix(color, Constants.Colors.WHITE, amount);
  }

  static darken(color: string, amount: number) {
    return Utils.mix(color, Constants.Colors.BLACK, amount);
  }
} satisfies IUtils;
