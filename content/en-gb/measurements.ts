import type { DailyTargets, Preferences } from "@/types";
import type { Content } from "../index";

export function measurements(
  content: Content,
  options: Preferences,
  display: (value: number, key: keyof DailyTargets) => number,
) {
  const { energyCopy: copy, units, settings, log, plan, training, extras, library } = content;
  const unit = (key: keyof DailyTargets) => {
    if (key === "calories") return options.kilojoules ? units.kilojoules : units.calories;
    if (key === "water") return options.litres ? units.litres : units.millilitres;
    return options[`${key}Mg`] ? units.milligrams : units.grams;
  };
  const quantity = (value: number, key: keyof DailyTargets) =>
    content.measurement(display(value, key), unit(key));
  const energy = (value: number) => quantity(value, "calories");
  const meal = (value: number, protein: number) =>
    energy(value) + " · " + quantity(protein, "protein") + " " + copy.protein;
  const number = (value: number) => log.number(display(value, "calories"));
  const calories = (value: number) => number(value) + " " + unit("calories");
  const macros = (p: DailyTargets) =>
    quantity(p.carbs, "carbs") +
    " " +
    copy.carbohydrates +
    " · " +
    quantity(p.fat, "fat") +
    " " +
    copy.fat;
  const hydration = (p: DailyTargets) =>
    quantity(p.fibre, "fibre") +
    " " +
    copy.fibre +
    " · " +
    quantity(p.water, "water") +
    " " +
    copy.water;
  return {
    ...content,
    display,
    quantity,
    unit,
    units: { ...units, kilocalories: units.calories, calories: unit("calories") },
    log: {
      ...log,
      ...(options.kilojoules
        ? {
            kinds: { ...log.kinds, budget: copy.target },
            sections: { ...log.sections, goal: copy.goal },
            calories,
            number,
            burned: (value: number) => calories(value) + " " + copy.burned,
            editEntry: (name: string, value: number) => copy.edit + " " + name + ", " + calories(value),
            foodDetails: (value: number, kind: string) => calories(value) + " · " + kind,
            budget: {
              ...log.budget,
              calories: settings.energy,
              ...copy.budget,
            },
          }
        : {}),
      editor: {
        ...log.editor,
        ...(options.kilojoules
          ? {
              calories: settings.energyInput,
              burned: settings.energyBurned,
              requiredPositive: settings.energyError,
            }
          : {}),
        ...(options.litres ? { water: settings.waterInput } : {}),
      },
    },
    training: {
      ...training,
      kcal: unit("calories"),
      addWater: options.litres ? (ml: number) => "+ " + quantity(ml, "water") : training.addWater,
    },
    extras: {
      ...extras,
      balance: options.kilojoules
        ? (amount: number, over: boolean) => energy(amount) + (over ? " " + copy.over : " " + copy.left)
        : (amount: number, over: boolean) => extras.balance(display(amount, "calories"), over),
    },
    library: {
      ...library,
      serving: options.kilojoules
        ? (duration: string, value: number) => copy.serving + " · " + duration + " · " + energy(value)
        : library.serving,
    },
    plan: {
      ...plan,
      calories: (value: number) => energy(value) + " / " + copy.day,
      meal,
      energy: (p: DailyTargets) => meal(p.calories, p.protein),
      macros: (p: DailyTargets) =>
        quantity(p.protein, "protein") +
        " " +
        copy.protein +
        " · " +
        quantity(p.carbs, "carbs") +
        " " +
        copy.carbs +
        " · " +
        quantity(p.fat, "fat") +
        " " +
        copy.fat,
      carbs: macros,
      hydration,
      water: hydration,
    },
  };
}
