import type { DailyTargets } from "@/types";

export const onboarding = {
  progress: (step: number, total: number) => `ARISTO FIT / ${step} OF ${total}`,
  position: (step: number, total: number) => `Step ${step} of ${total}`,
  goal: "What’s your main goal?",
  intro: "Choose a plan to start. You can change it later in your profile.",
  targetIntro:
    "Choose an estimate, set your own targets or just log meals. You can change this in Edit profile.",
  noTargets: "Track without targets",
  setTargets: "Set my daily targets",
  missing: "Select all six targets to finish.",
  skip: "Skip",
  previous: "Previous",
  next: "Next",
  finish: "Finish",
  saveError: "Couldn’t save your choices. Please try again.",
  loadError: "Couldn’t load your plan. Tap to retry.",
  select: "Select",
  blank: "Leave blank",
  dismiss: "Dismiss options",
  answer: (label: string, value: string) => `${label} · ${value}`,
  measurement: (value: string, unit: string) => `${value} ${unit}`,
};

export const plan = {
  open: "Open plan details",
  choose: "Choose a plan",
  empty: "You haven’t chosen a plan yet",
  emptyDetail: "Pick a goal and personalise your plan in a few steps.",
  restart: "Change plan",
  restartDetail: "Switch goals without re-entering your profile or measurements.",
  daily: "Daily targets",
  schedule: "Meal schedule",
  weekdays: "Weekdays",
  weekends: "Weekends",
  guidance: "Daily guidelines",
  answers: "My answers",
  note: "Move the snack before training and dinner after it. On rest days dinner can shift to 18:00-20:00.",
  meals: {
    morningSnack: "Morning snack",
    breakfast: "Breakfast",
    lunch: "Lunch",
    afternoonSnack: "Afternoon meal",
    dinner: "Dinner",
  },
  calories: (amount: number) => `${amount} kcal / day`,
  macros: (p: DailyTargets) => `${p.protein} g protein · ${p.carbs} g carbs · ${p.fat} g fat`,
  hydration: (p: DailyTargets) => `${p.fibre} g fibre · ${p.water / 1000} L plain water`,
  meal: (calories: number, protein: number) => `${calories} kcal · ${protein} g protein`,
  energy: (p: DailyTargets) => `${p.calories} kcal · ${p.protein} g protein`,
  carbs: (p: DailyTargets) => `${p.carbs} g carbohydrates · ${p.fat} g fat`,
  water: (p: DailyTargets) => `${p.fibre} g fibre · ${p.water} ml water`,
  weight: (weight?: number, goal?: number) =>
    (weight ? weight + " kg" : "Goal") + (goal ? " → " + goal + " kg" : ""),
  measurements: (age?: number, sex?: string, height?: number) =>
    [age && age + " years", sex, height && height + " cm"].filter(Boolean).join(" · "),
  bmi: (value: number) => "Starting BMI " + value.toFixed(1),
};

export const nutrition = {
  title: "Daily nutrition",
  energy: "Energy",
  water: "Water",
  nutrients: { protein: "Protein", carbs: "Carbs", fat: "Fat", fibre: "Fibre" },
  grams: (amount: number) => `${amount} g`,
  input: (name: string, unit = "g") => `${name} (${unit})`,
  of: (amount: number, unit: string) => `of ${amount} ${unit}`,
  progress: (label: string, amount: number, total: string) => `${label}, ${amount} ${total}`,
  partial: "Partial totals · Some foods have missing nutrient values.",
  optional: "Optional",
  invalid: "Enter nutrient amounts as positive numbers or leave blank.",
};

export const library = {
  title: "Recipe library",
  back: "Back to recipes",
  close: "Close recipe",
  serving: (duration: string, calories: number) => `1 serving · ${duration} · ${calories} kcal`,
  estimates: "Estimates vary by brand and portion.",
  log: "Log this meal",
  shopping: "Shopping list",
  instructions: "Weigh before cooking unless specified. Tap to tick off.",
  cook: "How to cook",
  search: "Search recipes",
  placeholder: (count: number) => `Search ${count} recipes or ingredients`,
  empty: "No matches. Try another ingredient.",
  safety: {
    poultry: "Cook poultry to 74°C in the centre.",
    mince: "Cook minced beef to 71°C.",
    steak: "Cook beef to 63°C and rest for 3 minutes.",
    salmon: "Cook salmon to 63°C.",
  },
};
