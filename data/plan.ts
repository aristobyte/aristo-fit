import current from "@/data/currentProfile.json";

export type Profile = {
  plan: "recomposition";
  age: number;
  sex: string;
  height: number;
  weight: number;
  goal: number;
  answers: Record<string, string[]>;
};

export const recomposition = {
  title: "Body recomposition",
  calories: 2500, protein: 165, carbs: 280, fat: 80, fibre: 30, water: 2000,
  schedule: [
    ["Breakfast", "08:00–09:30", "08:00–10:00", 600, 40],
    ["Lunch", "12:00–13:00", "12:00–14:00", 800, 50],
    ["Afternoon meal", "16:00–17:00", "15:30–17:30", 350, 25],
    ["Dinner", "19:30–21:00", "18:30–21:00", 750, 50],
  ] as const,
  guidance: [
    ["Saturated fat", "≤ 25 g"], ["Free sugars", "≤ 50 g"],
    ["Salt / sodium", "< 5 g / 2,000 mg"], ["Fruit & veg", "400–600 g"],
    ["Caffeine", "≤ 400 mg"], ["Trans fat", "Minimise"], ["Alcohol", "0 g"],
  ],
};

export const profile = (current as Partial<Profile>).plan === "recomposition"
  ? current as Profile : undefined;
export const plan = profile ? recomposition : undefined;
