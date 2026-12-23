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
import { images } from "@/assets";
import { Icons, type IconPropsType } from "@/icons";
import { Illustrations } from "@/illustrations";
import { Constants } from "./Constants";
import type { IUtils } from "./interfaces";

export const Utils = class Utils {
  static badgeProgress(
    rows: readonly DailyLogRow[],
    options: Preferences,
    profile?: Profile,
    plan?: DailyTargets,
  ) {
    const days = new Map<string, DailyLogRow[]>();
    const dishes = new Set<string>(),
      activities = new Set<string>(),
      weeks = new Set<number>(),
      months = new Set<string>();
    for (const row of rows) {
      const entries = days.get(row.day) ?? [];
      entries.push(row);
      days.set(row.day, entries);
    }
    const progress: Record<BadgeKey, number> = {
      weights: 0,
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fibre: 0,
      water: 0,
      streak: 0,
      loss: 0,
      goal: 0,
      rating: Number(options.rating > 0),
      days: 0,
      meals: 0,
      variety: 0,
      breakfast: 0,
      morningSnack: 0,
      lunch: 0,
      afternoonSnack: 0,
      dinner: 0,
      regular: 0,
      workouts: 0,
      activeDays: 0,
      cross: 0,
      hydration: 0,
      complete: 0,
      weekend: 0,
      weekday: 0,
      balance: 0,
      saved: options.favourites.length + options.templates.filter((t) => t.kind !== "exercise").length,
      pair: 0,
      weeks: 0,
      months: 0,
    };
    let budget = plan?.calories;
    let previous = -Infinity,
      run = 0;
    let start = profile?.weight;
    const goal = profile?.goal;
    const nutrients = Object.values(Constants.Nutrients);
    for (const day of [...days.keys()].sort()) {
      const list = days.get(day)!;
      const weight = list.find((row) => row.kind === "weight")?.value;
      if (weight != null) {
        progress.weights++;
        start ??= weight;
        if (goal && start > goal)
          progress.loss = Math.max(
            progress.loss,
            Math.floor(Math.min(start - goal, start - weight) + 1e-6),
          );
        if (goal && (start > goal ? weight <= goal : start < goal ? weight >= goal : weight === goal))
          progress.goal = 1;
      }
      budget = list.find((row) => row.kind === "budget")?.value ?? budget;
      const water = list.find((row) => row.kind === "water")?.value ?? 0;
      const metWater = !!plan?.water && water >= plan.water;
      if (water > 0) progress.hydration++;
      if (metWater) progress.water++;
      const sport = list.filter((row) => row.kind === "exercise");
      progress.workouts += sport.length;
      if (sport.length) progress.activeDays++;
      for (const row of sport) if (row.name) activities.add(row.name.trim().toLowerCase());
      const meals = list.filter(Utils.isFoodEntry);
      if (!meals.length) continue;
      progress.days++;
      if (sport.length) progress.pair++;
      const stamp = Date.parse(day + "T00:00:00Z") / 86400000;
      const weekday = new Date(stamp * 86400000).getUTCDay();
      if (weekday === 0 || weekday === 6) progress.weekend++;
      else progress.weekday++;
      months.add(day.slice(0, 7));
      weeks.add(Math.floor((stamp + 3) / 7));
      run = stamp === previous + 1 ? run + 1 : 1;
      previous = stamp;
      progress.streak = Math.max(progress.streak, run);
      progress.meals += meals.length;
      const slots = new Set(meals.map((meal) => meal.kind));
      for (const slot of slots)
        if (slot !== "budget" && slot !== "weight" && slot !== "water" && slot !== "coffee" && slot !== "exercise")
          progress[slot]++;
      for (const meal of meals) {
        if (meal.name) dishes.add(meal.name.trim().toLowerCase());
        if (nutrients.every((key) => meal[key] != null)) progress.complete++;
      }
      if (!slots.has("breakfast") || !slots.has("lunch") || !slots.has("dinner")) continue;
      progress.regular++;
      const energy = Utils.totalFood(list);
      if (budget && energy >= budget * 0.9 && energy <= budget) {
        progress.calories++;
        if (metWater) progress.balance++;
      }
      for (const key of nutrients) {
        const target = plan?.[key];
        if (!target || meals.some((row) => row[key] == null)) continue;
        const total = Utils.sumEntries(meals, key);
        if (total >= target * 0.9 && total <= target) progress[key]++;
      }
    }
    return {
      ...progress,
      cross: activities.size,
      variety: dishes.size,
      weeks: weeks.size,
      months: months.size,
    };
  }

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

  static shiftDate(date: Date, days: number) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, 12);
  }
  static weekStart(date: Date) {
    return Utils.shiftDate(date, -((date.getDay() + 6) % 7));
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

  static isLoggedEntry(entry: Pick<LogEntry, "kind" | "value">) {
    return (
      entry.kind !== Constants.MetricKinds.BUDGET &&
      (entry.kind !== Constants.MetricKinds.WATER || entry.value > 0)
    );
  }
  static isFoodEntry(entry: LogEntry) {
    return entry.name !== null && entry.kind !== Constants.EntryKinds.EXERCISE && entry.kind !== Constants.MetricKinds.COFFEE;
  }

  static sumEntries(entries: readonly LogEntry[], key: Nutrient | "value" = "value") {
    return entries.reduce(function (total, entry) {
      return total + (entry[key] ?? 0);
    }, 0);
  }

  static totalFood(entries: readonly LogEntry[]) {
    return Utils.sumEntries(entries.filter((entry) => Utils.isFoodEntry(entry) || entry.kind === Constants.MetricKinds.COFFEE));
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

  static shoppingList(recipes: readonly Recipe[]) {
    const items = new Map<string, Recipe["ingredients"][number]>();
    for (const recipe of recipes) {
      for (const item of recipe.ingredients) {
        const previous = items.get(item.key);
        items.set(item.key, { ...item, grams: (previous?.grams ?? 0) + item.grams });
      }
    }
    return [...items.values()].sort((a, b) => a.label.localeCompare(b.label));
  }

  static matchesMeal(kind: string, filter: string) {
    return (
      filter === "all" || kind === filter || (filter === "morningSnack" && kind === "afternoonSnack")
    );
  }
  static matchesWorkout(item: { group?: string; equipment?: string }, type: string, equipment = "all") {
    return (
      type === "all" ||
      (type === "gym"
        ? !!item.equipment && (equipment === "all" || equipment === item.equipment)
        : type === (item.group ?? "general"))
    );
  }
  static filterRecipes(recipes: readonly Recipe[], category: Recipe["kind"] | "all", query: string) {
    const term = query.trim().toLowerCase();
    return recipes.filter(function (meal) {
      if (!term) return category === "all" || meal.kind === category;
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
      case Constants.Screens.WORKOUT:
        return <Icons.Dumbbell {...props} />;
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
