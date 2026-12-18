import { planTypes, type DailyTargets, type PlanType, type Profile } from "./plan";

function range(from: number, to: number, step = 1) {
  return Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => String(from + i * step));
}

const times = range(0, 23).map((hour) => hour.padStart(2, "0") + ":00");
const weights = range(30, 300);

export const pages = [
  {
    title: "About you",
    intro: "Choose your measurements. You can leave any of these blank.",
    fields: [
      { key: "age", label: "Age", options: range(13, 110), unit: "years" },
      { key: "sex", label: "Sex", options: ["Female", "Male", "Prefer not to say"] },
      { key: "height", label: "Height", options: range(100, 240), unit: "cm" },
      { key: "weight", label: "Current weight", options: weights, unit: "kg" },
      { key: "goal", label: "Target weight", options: weights, unit: "kg" },
      { key: "waist", label: "Waist circumference", options: range(40, 220), unit: "cm" },
    ],
  },
  {
    title: "Movement & training",
    intro: "Think about a typical week, including time away from the gym.",
    fields: [
      {
        key: "activity",
        label: "Workday activity",
        options: ["Mostly seated", "Often on my feet", "Physical work"],
        radio: true,
      },
      {
        key: "steps",
        label: "Daily steps",
        options: ["Under 5,000", "5,000–9,999", "10,000–14,999", "15,000 or more"],
      },
      {
        key: "training",
        label: "Main activity",
        options: [
          "Strength training",
          "Cardio",
          "Mixed gym sessions",
          "Sports",
          "Walking",
          "No regular training",
        ],
      },
      { key: "sessions", label: "Workouts per week", options: range(0, 7) },
      { key: "duration", label: "Workout length", options: range(15, 180, 15), unit: "min" },
    ],
  },
  {
    title: "Your routine",
    intro: "Pick the closest hour for your usual weekday routine.",
    fields: [
      { key: "wake", label: "Wake up", options: times },
      { key: "lunch", label: "Lunch break", options: times },
      { key: "workout", label: "Start training", options: [...times, "Varies"] },
      { key: "bed", label: "Bedtime", options: times },
      { key: "sleep", label: "Sleep per night", options: range(3, 12), unit: "hours" },
    ],
  },
  {
    title: "Eating habits",
    intro: "What does a normal day look like?",
    fields: [
      {
        key: "meals",
        label: "Preferred meal pattern",
        options: ["Fewer, larger meals", "Smaller, frequent meals", "No preference"],
        radio: true,
      },
      {
        key: "hunger",
        label: "When are you hungriest?",
        options: ["Morning", "Afternoon", "Evening", "It varies"],
      },
      { key: "drinks", label: "Water per day", options: range(250, 5000, 250), unit: "ml" },
      { key: "coffee", label: "Coffees per day", options: [...range(0, 9), "10+"] },
      {
        key: "tracking",
        label: "Nutrition tracking",
        options: ["New to tracking", "Tracked before", "Currently tracking"],
      },
    ],
  },
  {
    title: "Food & cooking",
    intro: "Save your preferences for future meal planning.",
    fields: [
      {
        key: "diet",
        label: "Eating style",
        options: ["No preference", "Vegetarian", "Vegan", "Pescatarian", "Other"],
      },
      {
        key: "cuisine",
        label: "Favourite cuisine",
        options: [
          "Italian",
          "Chinese",
          "Polish",
          "Mediterranean",
          "Indian",
          "Mexican",
          "Mixed",
          "Other",
        ],
      },
      {
        key: "prep",
        label: "Cooking routine",
        options: ["Fresh each day", "Meal prep", "A mix of both"],
        radio: true,
      },
      {
        key: "minutes",
        label: "Time to cook",
        options: ["Under 15 min", "15–30 min", "30–60 min", "Over an hour"],
      },
      { key: "scale", label: "Kitchen scale", options: ["Yes", "No"] },
    ],
  },
  {
    title: "Dietary needs",
    intro: "Optional and saved on this device. Recipes are not filtered for allergies or medical needs.",
    fields: [
      {
        key: "allergies",
        label: "Food allergies or intolerances?",
        options: ["Yes", "No", "Prefer not to say"],
        radio: true,
      },
      {
        key: "health",
        label: "Any health considerations affecting your diet?",
        options: ["Yes", "No", "Prefer not to say"],
        radio: true,
      },
    ],
  },
] as const;

export const targetFields = [
  { key: "calories", label: "Energy", options: range(500, 7000, 50), unit: "kcal" },
  { key: "protein", label: "Protein", options: range(5, 400, 5), unit: "g" },
  { key: "carbs", label: "Carbohydrates", options: range(0, 900, 5), unit: "g" },
  { key: "fat", label: "Fat", options: range(5, 300, 5), unit: "g" },
  { key: "fibre", label: "Fibre", options: range(1, 100), unit: "g" },
  { key: "water", label: "Water", options: range(250, 6000, 250), unit: "ml" },
] as const;

export type Field = {
  key: string;
  label: string;
  options: readonly string[];
  unit?: string;
  radio?: boolean;
};

export type Choices = Partial<
  Record<(typeof pages)[number]["fields"][number]["key"] | keyof DailyTargets, string>
>;

export const goals = Object.keys(planTypes) as PlanType[];

export function initialChoices(profile?: Profile): Choices {
  const values: Choices = { ...profile?.choices };
  for (const key of ["age", "sex", "height", "weight", "goal"] as const) {
    if (profile?.[key] != null) values[key] = String(profile[key]);
  }
  for (const { key } of targetFields) {
    if (profile?.targets) values[key] = String(profile.targets[key]);
  }
  return values;
}

export function buildProfile(
  type: PlanType,
  values: Choices,
  withTargets: boolean,
  previous?: Profile,
): Profile {
  const answers: Profile["answers"] = { ...previous?.answers };
  for (const page of pages) {
    const lines: string[] = [];
    for (const field of page.fields) {
      const value = values[field.key];
      if (value)
        lines.push([field.label, "·", value, "unit" in field ? field.unit : ""].join(" ").trim());
    }
    if (lines.length) answers[page.title] = lines;
    else delete answers[page.title];
  }
  const choices = { ...values };
  let targets: DailyTargets | undefined;
  if (withTargets) {
    if (targetFields.some(({ key }) => !values[key])) throw new Error("Missing daily target");
    targets = Object.fromEntries(
      targetFields.map(({ key }) => [key, Number(values[key])]),
    ) as DailyTargets;
  } else {
    for (const { key } of targetFields) delete choices[key];
  }
  return {
    plan: type,
    targets,
    choices,
    guidance: withTargets && previous?.plan === type ? previous.guidance : undefined,
    age: values.age ? Number(values.age) : undefined,
    sex: values.sex,
    height: values.height ? Number(values.height) : undefined,
    weight: values.weight ? Number(values.weight) : undefined,
    goal: values.goal ? Number(values.goal) : undefined,
    answers,
  };
}
