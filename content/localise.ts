import type { Content } from "./index";
import { EN_GB } from "./en-gb";

type Static<T> = T extends readonly unknown[]
  ? T
  : T extends object
    ? {
        [K in keyof T as T[K] extends (...args: never[]) => unknown ? never : K]: Static<T[K]>;
      }
    : T;

export function localise(
  locale: string,
  copy: Static<Omit<Content, "languages">>,
  words: {
    of: string;
    step: string;
    goal: string;
    bmi: string;
    new: string;
    week: string;
    replace: string;
    portion: string;
    total: string;
    logging: string;
    log: string;
    logged: string;
    again: string;
    addTo: string;
    edit: string;
    remove: string;
    saved: string;
    selected: string;
    recipes: [string, string, string];
    feedback: string;
    earned: string;
    search: string;
  },
): Content {
  const digits = new Intl.NumberFormat(locale, { maximumFractionDigits: 3, useGrouping: false });
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });
  const date = new Intl.DateTimeFormat(locale, { weekday: "long", month: "long", day: "numeric" });
  const month = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" });
  const full = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric" });
  const decimal = (places: number) =>
    new Intl.NumberFormat(locale, {
      minimumFractionDigits: places,
      maximumFractionDigits: places,
      useGrouping: false,
    });
  const tenths = decimal(1),
    hundredths = decimal(2);
  const { units, energyCopy: e } = copy;
  const measurement = (amount: number, unit: string) => digits.format(amount) + " " + unit;
  const calories = (value: number) => number.format(value) + " " + units.calories;
  const meal = (kcal: number, p: number) =>
    calories(kcal) + " · " + measurement(p, units.grams) + " " + e.protein;
  const format = (pattern: string, value: string | number) => pattern.replace("{}", () => String(value));
  return {
    ...EN_GB,
    ...copy,
    measurement,
    planner: {
      ...EN_GB.planner,
      ...copy.planner,
      sessions: (n) => format(words.week, n),
      minutes: (n) => measurement(n, units.minutes),
      replace: (meal) => format(words.replace, meal),
      portion: (amount) => hundredths.format(amount) + " × " + words.portion,
      speed: (speed) => tenths.format(speed) + " " + units.kilometres + "/" + (locale === "ru-RU" ? units.hours : "h"),
      volume: (value) => format(words.total, measurement(value, units.kilograms)),
    },
    diary: {
      ...copy.diary,
      month: (d) => month.format(d),
      full: (d) => full.format(d),
      logging: (d) => format(words.logging, d),
      log: (d) => format(words.log, d),
      loggedOn: (d) => format(words.logged, d),
    },
    training: {
      ...copy.training,
      newMeal: (label) => words.new + " · " + label,
      addWater: (ml) => "+ " + measurement(ml, units.millilitres),
    },
    extras: {
      ...EN_GB.extras,
      ...copy.extras,
      resultCount: (n) =>
        n +
        " " +
        words.recipes[
          (locale === "ru-RU" ? n % 10 === 1 && n % 100 !== 11 : n === 1)
            ? 0
            : (locale === "pl-PL" || locale === "ru-RU") && n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)
              ? 1
              : 2
        ],
      litreValue: (ml) => measurement(ml / 1000, units.litres),
      balance: (n, over) => calories(n) + " " + (over ? e.over : e.left),
      savedCount: (n) => format(words.saved, n),
      listCount: (n) => format(words.selected, n),
      rating: (n) => n + " " + words.of + " 5",
      feedbackBody: (n) => format(words.feedback, n),
      count: (n, total) => format(words.earned, n + " " + words.of + " " + total),
    },
    onboarding: {
      ...EN_GB.onboarding,
      ...copy.onboarding,
      progress: (s, n) => "ARISTO FIT / " + s + " " + words.of.toUpperCase() + " " + n,
      position: (s, n) => words.step + " " + s + " " + words.of + " " + n,
      measurement: (v, u) => v.replace(".", ",") + " " + u,
    },
    plan: {
      ...copy.plan,
      calories: (n) => calories(n) + " / " + e.day,
      meal,
      energy: (p) => meal(p.calories, p.protein),
      macros: (p) =>
        measurement(p.protein, units.grams) +
        " " +
        e.protein +
        " · " +
        measurement(p.carbs, units.grams) +
        " " +
        e.carbs +
        " · " +
        measurement(p.fat, units.grams) +
        " " +
        e.fat,
      carbs: (p) =>
        measurement(p.carbs, units.grams) +
        " " +
        e.carbohydrates +
        " · " +
        measurement(p.fat, units.grams) +
        " " +
        e.fat,
      water: (p) =>
        measurement(p.fibre, units.grams) +
        " " +
        e.fibre +
        " · " +
        measurement(p.water, units.millilitres) +
        " " +
        e.water,
      hydration: (p) =>
        measurement(p.fibre, units.grams) +
        " " +
        e.fibre +
        " · " +
        measurement(p.water / 1000, units.litres) +
        " " +
        e.water,
      weight: (w, g) =>
        (w ? measurement(w, units.kilograms) : words.goal) +
        (g ? " → " + measurement(g, units.kilograms) : ""),
      measurements: (age, sex, height) =>
        [age && measurement(age, units.years), sex, height && measurement(height, units.centimetres)]
          .filter(Boolean)
          .join(" · "),
      bmi: (v) => words.bmi + " " + tenths.format(v),
    },
    nutrition: {
      ...EN_GB.nutrition,
      ...copy.nutrition,
      grams: (n) => measurement(n, units.grams),
      of: (n, u) => words.of + " " + measurement(n, u),
      progress: (l, n, t) => l + ", " + digits.format(n) + " " + t,
    },
    library: {
      ...copy.library,
      serving: (duration, n) => e.serving + " · " + duration + " · " + calories(n),
      placeholder: (n) => format(words.search, n),
    },
    settings: { ...copy.settings, profileDisplay: (name) => copy.profile.title + " · " + name },
    log: {
      ...copy.log,
      addAgain: (n) => format(words.again, n),
      addToMeal: (m) => format(words.addTo, m),
      removeNamedEntry: (n) => format(words.remove, n),
      editEntry: (n, v) => format(words.edit, n) + ", " + calories(v),
      burned: (v) => calories(v) + " " + e.burned,
      calories,
      water: (v) => measurement(v, units.millilitres),
      weight: (v) => measurement(v, units.kilograms),
      foodDetails: (v, k) => calories(v) + " · " + k,
      number: (v) => number.format(v),
      date: (d) => date.format(d),
    },
  };
}
