import { planner } from "./planner";
import { measurements } from "./measurements";
import { diary } from "./diary";
import { training } from "./training";
import { extras } from "./extras";
import type { LogKind } from "@/types";
import { questions, units } from "./onboarding";
import { plans, guidance } from "./plans";
import { ingredients, categories, recipes } from "./recipes";
import { onboarding, plan, nutrition, library } from "./features";

const measurement = (amount: number, unit: string) => `${amount} ${unit}`;
const number = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 });
const date = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  month: "long",
  day: "numeric",
});

export const EN_GB = {
  ...questions,
  planner,
  measurements,
  extras,
  training,
  diary,
  units,
  measurement,
  plans,
  guidance,
  ingredients,
  categories,
  recipes,
  onboarding,
  plan,
  nutrition,
  library,
  language: "Language",
  energyCopy: {
    target: "Daily energy target",
    goal: "Energy goal",
    burned: "burned",
    edit: "Edit",
    over: "over target",
    left: "left",
    serving: "1 serving",
    day: "day",
    protein: "protein",
    carbs: "carbs",
    carbohydrates: "carbohydrates",
    fat: "fat",
    fibre: "fibre",
    water: "water",
    budget: {
      progress: "Energy target used",
      empty: "Set an energy target to see your remaining energy.",
      detail: "Food and drink energy. Exercise is logged separately.",
      setTarget: "Set energy target",
      editTarget: "Edit energy target",
    },
  },
  languages: { "pl-pl": "Polski", "en-gb": "English (UK)", "es-es": "Español", "de-de": "Deutsch", "ru-ru": "Русский" },
  appName: "Aristo Fit",
  router: {
    dashboard: "Dashboard",
    log: "Log",
    add: "Add",
    workout: "Workout",
    discover: "Discover",
    settings: "Settings",
    user: "User",
    plan: "My plan",
  } as Record<string, string>,
  common: {
    loading: "Loading",
    add: "Add",
    cancel: "Cancel",
    save: "Save",
    retry: "Try again",
    noValue: "—",
  },
  navigation: { settings: "Settings", back: "Go back", profile: "Profile" },
  picker: {
    browseMeals: "Browse recipes",
    browseExercises: "Browse exercises",
    manual: "Enter manually",
    quick: "Quick picks",
    mealType: "Meal type",
    type: "Workout type",
    equipment: "Equipment",
    general: "General",
    none: "No equipment",
    empty: "Save a favourite or create your own in Add to see it here.",
    allEquipment: "All equipment",
  },
  sheet: { close: "Close sheet", dismissBackdrop: "Dismiss sheet backdrop" },
  coffee: {
    add: "Add coffee",
    edit: "Edit coffee",
    size: "Cup size",
    milk: "With milk",
    share: "Milk share of total volume",
    black: "Black coffee",
    estimated: "Estimated energy",
    servings: "Servings",
    hint: "Estimate based on unsweetened brewed coffee and whole milk.",
  },
  log: {
    sections: {
      achievements: "Achievements",
      today: "Today",
      budget: "Budget",
      goal: "Calorie goal",
      measurements: "Measurements",
      activity: "Activity",
      meals: "Meals",
      addFood: "Add food",
      recentFoods: "Recent foods",
    },
    kinds: {
      coffee: "Coffee",
      budget: "Daily calorie target",
      weight: "Weight",
      water: "Water",
      exercise: "Exercise",
      breakfast: "Breakfast",
      morningSnack: "Morning snacks",
      lunch: "Lunch",
      afternoonSnack: "Afternoon snacks",
      dinner: "Dinner",
    } satisfies Record<LogKind, string>,
    loadError: "Could not load this day’s log.",
    loading: "Loading daily log",
    foodsLoadError: "Could not load recent foods.",
    foodsLoading: "Loading recent foods…",
    foodsEmpty: "Foods you log will appear here for quick reuse.",
    addAgain(name: string) {
      return `Add ${name} again`;
    },
    noActivity: "No activity logged",
    noFood: "No food logged",
    addExercise: "Add exercise",
    addToMeal(meal: string) {
      return `Add to ${meal.toLocaleLowerCase("en-GB")}`;
    },
    removeNamedEntry(name: string) {
      return `Remove ${name}`;
    },
    editEntry(name: string, value: number) {
      return `Edit ${name}, ${number.format(value)} calories`;
    },
    burned(value: number) {
      return `${number.format(value)} kcal burned`;
    },
    calories(value: number) {
      return `${number.format(value)} kcal`;
    },
    water(value: number) {
      return `${number.format(value)} mL`;
    },
    weight(value: number) {
      return `${number.format(value)} kg`;
    },
    foodDetails(value: number, kind: string) {
      return `${number.format(value)} kcal · ${kind}`;
    },
    number(value: number) {
      return number.format(value);
    },
    date(value: Date) {
      return date.format(value);
    },
    noWeight: "No weigh-in recorded",
    weightAction: "Log weight",
    waterAction: "Set water total",
    logEntry: "Log",
    editWeight: "Edit weight",
    setWater: "Set",
    budget: {
      calories: "Calories",
      target: "Target",
      eaten: "Eaten",
      over: "Over budget",
      remaining: "Remaining",
      progress: "Calorie target used",
      empty: "Set a target to see your remaining calories.",
      detail: "Food and drink calories. Exercise is logged separately.",
      setTarget: "Set calorie target",
      editTarget: "Edit calorie target",
    },
    editor: {
      name: "Name",
      weight: "Weight (kg)",
      water: "Daily water total (mL)",
      burned: "Calories burned (kcal)",
      calories: "Calories (kcal)",
      nameRequired: "Enter a name.",
      invalidWeight: "Enter a weight greater than zero, with up to two decimal places.",
      requiredPositive: "Enter a whole number greater than zero.",
      requiredNonNegative: "Enter zero or a positive whole number.",
      saveError: "Could not save this entry. Try again.",
      removeError: "Could not remove this entry. Try again.",
      working: "Working…",
      removeEntry: "Remove entry",
      confirmRemoval: "Remove entry?",
      removeDetail: "This will update the totals for this date.",
      keepEntry: "Keep entry",
      removing: "Removing…",
      remove: "Remove",
    },
  },
  profile: {
    title: "Profile",
    untitled: "Your profile",
    local: "Stored on this device",
    loadError: "Could not load your profile.",
    invalidName: "Enter a display name.",
    saveError: "Could not save your profile. Try again.",
    edit: "Edit profile",
    displayName: "Display name",
    saving: "Saving…",
    save: "Save profile",
    measurements: "My measurements",
    addMeasurements: "Add measurements",
  },
  settings: {
    theme: "Theme",
    themes: { dark: "Dark", light: "Light" },
    themeError: "Couldn’t save your theme. Please try again.",
    personalise: "Personalise",
    profileDisplay(name: string) {
      return `Profile · ${name}`;
    },
    openProfile: "Open profile",
    openWorkout: "Open workout",
    dataAndUnits: "Data and units",
    support: "Support",
    storedLocally: "Your log and profile are stored on this device.",
    units: "Nutrition units",
    energy: "Energy",
    energyBurned: "Energy burned (kJ)",
    energyInput: "Energy (kJ)",
    waterInput: "Daily water total (L)",
    waterError: "Enter litres with up to three decimal places.",
    energyError: "Enter a positive energy value with up to three decimal places.",
    energyValue: "Enter zero or a positive energy value with up to three decimal places.",
    contactSupportAgent: "Contact a support agent",
    contactSupportAgentDetails: "Send us an e-mail (info@aristobyte.com).",
    browseHelpArticles: "Browse help articles",
    browseHelpArticlesDetails: "Find information that might help you.",
    FAQ: "FAQ",
    FAQDetails: "Find answers to common questions",
  },
  notFound: {
    title: "Page not found",
    description: "This link does not match an Aristo Fit screen.",
    goHome: "Go to Dashboard",
  },
};
