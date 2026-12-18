import type { Choices } from "./journey";
import current from "@/data/currentProfile.json";

export const planTypes = {
  fatLoss: {
    title: "Fat loss",
    description: "Reduce body fat while preserving muscle and strength.",
  },
  muscleGain: {
    title: "Muscle gain",
    description: "Build muscle and support recovery between strength sessions.",
  },
  recomposition: {
    title: "Body recomposition",
    description: "Lose body fat and build muscle at the same time.",
  },
  maintenance: {
    title: "Weight maintenance",
    description: "Keep your weight steady with a consistent eating routine.",
  },
  endurance: {
    title: "Endurance",
    description: "Fuel longer workouts and replenish energy between sessions.",
  },
} as const;

export type PlanType = keyof typeof planTypes;

export type DailyTargets = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fibre: number;
  water: number;
};

type Guidance = readonly (readonly [string, string])[];

export type Profile = {
  plan: PlanType;
  targets?: DailyTargets;
  guidance?: Guidance;
  choices?: Choices;
  age?: number;
  sex?: string;
  height?: number;
  weight?: number;
  goal?: number;
  answers: Record<string, string[]>;
};

// Relative shares preserve the original four meals as daily targets change.
const meals = [
  ["Breakfast", "08:00–09:30", "08:00–10:00", 24, 8],
  ["Lunch", "12:00–13:00", "12:00–14:00", 32, 10],
  ["Afternoon meal", "16:00–17:00", "15:30–17:30", 14, 5],
  ["Dinner", "19:30–21:00", "18:30–21:00", 30, 10],
] as const;

function allocate(total: number, column: 3 | 4) {
  const weight = meals.reduce((sum, meal) => sum + meal[column], 0);
  let cumulative = 0;
  let allocated = 0;
  return meals.map((meal) => {
    cumulative += meal[column];
    const next = cumulative === weight ? total : Math.round((total * cumulative) / weight);
    const portion = next - allocated;
    allocated = next;
    return portion;
  });
}

export function createPlan(type: PlanType, targets: DailyTargets, guidance: Guidance = []) {
  const calories = allocate(targets.calories, 3);
  const protein = allocate(targets.protein, 4);
  const schedule = meals.map(
    ([name, weekday, weekend], index) =>
      [name, weekday, weekend, calories[index], protein[index]] as const,
  );
  return { ...targets, type, ...planTypes[type], schedule, guidance };
}

export type NutritionPlan = ReturnType<typeof createPlan>;

// Existing local profiles predate per-user targets.
export const recomposition = createPlan(
  "recomposition",
  {
    calories: 2500,
    protein: 165,
    carbs: 280,
    fat: 80,
    fibre: 30,
    water: 2000,
  },
  [
    ["Saturated fat", "≤ 25 g"],
    ["Free sugars", "≤ 50 g"],
    ["Salt / sodium", "< 5 g / 2,000 mg"],
    ["Fruit & veg", "400–600 g"],
    ["Caffeine", "≤ 400 mg"],
    ["Trans fat", "Minimise"],
    ["Alcohol", "0 g"],
  ],
);

export function resolvePlan(selection: Pick<Profile, "plan" | "targets" | "guidance">) {
  if (selection.targets) {
    return createPlan(selection.plan, selection.targets, selection.guidance);
  }
  return undefined;
}

const saved = current as Partial<Profile>;
const legacy = saved.plan === "recomposition" && !saved.targets ? recomposition : undefined;
export const profile: Profile | undefined =
  saved.plan && Object.prototype.hasOwnProperty.call(planTypes, saved.plan)
    ? {
        ...(saved as Profile),
        targets:
          saved.targets ??
          (legacy && {
            calories: legacy.calories,
            protein: legacy.protein,
            carbs: legacy.carbs,
            fat: legacy.fat,
            fibre: legacy.fibre,
            water: legacy.water,
          }),
        guidance: saved.guidance ?? legacy?.guidance,
      }
    : undefined;
