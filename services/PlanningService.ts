import { Constants } from "./Constants";
import type { IPlanningService, Selection } from "./interfaces";
import type { Session, Recipe, Plan, MealSlot } from "@/types";

const energy = Constants.Energy;
export const PlanningService = class PlanningService {
  static frequency(p: Selection) {
    const sessions = Number(p.choices?.sessions);
    return Number.isInteger(sessions) && sessions >= 0 && sessions <= 7
      ? sessions
      : energy.goals[p.plan].sessions;
  }
  static targets(p: Selection) {
    const { weight, age, sex, height, goal, choices: c } = p;
    if (
      !weight ||
      !age ||
      !height ||
      age < energy.ageMin ||
      age > energy.ageMax ||
      !(sex === "female" || sex === "male") ||
      c?.health === "yes" ||
      c?.health === "undisclosed"
    )
      return;
    if (Math.min(weight, goal || weight) / (height / 100) ** 2 < energy.minBMI) return;
    const r = energy.resting;
    const resting = weight * r.kg + height * r.cm - age * r.year + r[sex];
    const base = energy.activity[c?.activity as keyof typeof energy.activity] ?? energy.activity.seated;
    const steps = energy.stepBonus[c?.steps as keyof typeof energy.stepBonus] ?? 0;
    const factor = Math.min(
      energy.maxActivity,
      base +
        steps +
        this.frequency(p) *
          energy.trainingBonus *
          Math.min(1.5, Number(c?.duration || energy.defaultMinutes) / energy.defaultMinutes),
    );
    const policy = energy.goals[p.plan];
    const gap = goal ? goal - weight : 0;
    const change = goal
      ? Math.sign(policy.change) === Math.sign(gap)
        ? Math.sign(gap) * Math.min(Math.abs(policy.change), Math.abs(gap) / weight)
        : 0
      : policy.change;
    const calories = Math.round((resting * factor * (1 + change)) / 10) * 10;
    if (!Number.isFinite(calories) || calories < energy.minimum || calories > energy.maximum) return;
    const reference = Math.min(weight, goal || weight);
    const protein = Math.round(
      Math.min((calories * energy.maxProteinShare) / energy.proteinKcal, reference * policy.protein),
    );
    const fat = Math.round((calories * energy.fatShare) / energy.fatKcal);
    return {
      calories,
      protein,
      fat,
      carbs: Math.round(
        (calories - protein * energy.proteinKcal - fat * energy.fatKcal) / energy.carbKcal,
      ),
      fibre: Math.round((calories * energy.fibrePerThousand) / 1000),
      water: Math.min(
        energy.waterUpper,
        Math.max(energy.waterLower, Math.round((reference * energy.waterPerKg) / 100) * 100),
      ),
    };
  }
  static range(value: number) {
    return [Math.round(value * (1 - energy.range)), Math.round(value * (1 + energy.range))] as const;
  }
  static session(id?: string, minutes?: number, raw?: string | null): Session {
    if (raw)
      try {
        const data = JSON.parse(raw);
        if (
          ["lift", "cardio", "body", "stretch"].includes(data.mode) &&
          ["sets", "reps", "load", "minutes", "distance"].every((key) => typeof data[key] === "string")
        )
          return data;
      } catch {}
    const move = id?.split("-")[0] ?? "";
    const fixedBar = move.startsWith("pullBar");
    const barHold = /^(pullBarHang|pullBarCoreHold|pullBarSupport|pullBarFrontLever|pullBarBackLever)$/.test(
      move,
    );
    const mode =
      /^(bike|treadmill|erg|run|stairs|elliptical|ski|march|jack|punch|skate|climber|airbike|walk)$/.test(
        move,
      )
        ? "cardio"
        : /^(plank|wall|reach|rock|hold)$/.test(move) || barHold
          ? "stretch"
          : /^(squat|lunge|hinge|calf|bridge|side|press|kneePress|bird|dead|kick|crunch)$/.test(move) ||
              fixedBar
            ? "body"
            : "lift";
    const defaultMinutes = mode === "cardio" ? "20" : mode === "stretch" ? (barHold ? "0.5" : "2") : "";
    return {
      mode,
      exerciseId: id,
      sets: "3",
      reps: "10",
      load: "",
      minutes: minutes ? String(minutes) : defaultMinutes,
      distance: "",
    };
  }
  static burn(s: Session, weight?: number) {
    if (!weight || weight <= 0 || !Number.isFinite(weight)) return;
    const minutes =
      s.minutes || s.mode === "cardio" || s.mode === "stretch"
        ? Number(s.minutes.replace(",", "."))
        : (+s.sets * +s.reps * energy.secondsPerRep + Math.max(0, +s.sets - 1) * energy.restSeconds) /
          60;
    if (!(minutes > 0 && minutes <= 1440)) return;
    if (s.mode === "lift") {
      const load = Number(s.load.replace(",", "."));
      const reps = Number(s.sets) * Number(s.reps);
      if (!Number.isFinite(load) || load < 0 || !Number.isFinite(reps) || reps <= 0) return;
      // Approximate intensity from body-weight equivalents lifted per minute, bounded by moderate and vigorous lifting METs.
      const rate = (load * reps) / (weight * minutes);
      const intensity = rate / (rate + energy.liftHalfIntensityPerMinute);
      const met = energy.met.lift + (energy.vigorousLiftMet - energy.met.lift) * intensity;
      return Math.round((met * weight * minutes) / 60);
    }
    const speed = (Number(s.distance.replace(",", ".")) * 60) / minutes;
    const move = s.exerciseId?.split("-")[0];
    const m = energy.met;
    const met =
      s.mode !== "cardio"
        ? m[s.mode]
        : move === "bike" || move === "airbike"
          ? m.bike
          : move === "erg"
            ? m.row
            : move === "stairs"
              ? m.stairs
              : move === "elliptical"
                ? m.elliptical
                : speed > 0
                  ? (energy.speeds.find(([limit]) => speed < limit)?.[1] ?? m.run)
                  : move === "run"
                    ? m.run
                    : move === "treadmill" || move === "walk"
                      ? m.walk
                      : m.cardio;
    return Math.round((met * weight * minutes) / 60);
  }
  static training(p: Selection, day: number) {
    const n = this.frequency(p);
    if (!n || day < 1 || day > 31) return [];
    const index = (day - 1) % 7;
    const session = Math.floor((index * n) / 7);
    if (index !== Math.ceil((session * 7) / n)) return [];
    const week = Math.floor((day - 1) / 7);
    const cardio = ["treadmill-0", "bike-0", "elliptical-0", "erg-0", "run-0", "stairs-0"];
    const choice = p.choices?.training;
    const endurance = p.plan === "endurance" || choice === "cardio";
    const legs = ["legPress-0", "legCurl-0", "calfMachine-0", "hipAbduction-0", "extension-0"];
    const upper = [
      "chestMachine-0",
      "cableRow-0",
      "pulldown-0",
      "shoulderMachine-0",
      "curlMachine-0",
      "triceps-0",
    ];
    const i = week + session;
    const minutes = Number(p.choices?.duration || energy.defaultMinutes);
    const capacity = Math.max(1, Math.min(6, Math.floor(minutes / 7)));
    if (choice === "none" && p.plan !== "muscleGain")
      return ["treadmill-0", "squat-0", "bird-0", "reach-0"].slice(0, capacity);
    if (choice === "walking") return ["treadmill-" + (i % 2)];
    if (session >= 5 || (n >= 4 && session === 2)) return ["treadmill-0", "reach-0"];
    if (endurance && session % 2 === 0)
      return [cardio[i % cardio.length], "bird-0", "reach-0"].slice(0, capacity);
    const strength =
      p.plan === "muscleGain" && n >= 4
        ? session % 2
          ? legs
          : upper
        : [
            legs[i % legs.length],
            upper[i % 2],
            upper[2 + (i % 2)],
            legs[(i + 1) % legs.length],
            "dead-0",
          ];
    const aerobic = cardio[(i + 1) % cardio.length];
    const moves =
      p.plan === "fatLoss"
        ? [aerobic, ...strength]
        : p.plan === "maintenance"
          ? [strength[0], aerobic, ...strength.slice(1)]
          : p.plan === "recomposition"
            ? [...strength.slice(0, 3), aerobic, ...strength.slice(3)]
            : strength;
    return moves.slice(0, capacity);
  }
  static meals(p: Selection, plan: Plan, slot: MealSlot, day: number, recipes: Recipe[]) {
    const diet = p.choices?.diet;
    if (p.choices?.allergies === "yes" || diet === "other") return [];
    const meat = ["chicken", "turkey", "beef", "steak", "stock"];
    const fish = ["trout", "salmon", "tuna", "prawns", "caesar"];
    const animal = [
      "egg",
      "milk",
      "butter",
      "feta",
      "cheddar",
      "goat",
      "blue",
      "kefir",
      "cottage",
      "curd",
      "yoghurt",
      "skyr",
      "parmesan",
      "mozzarella",
      "honey",
      "pesto",
      "pastry",
      "chocolate",
      "biscuits",
      "pierogi",
      "gnocchi",
      "lazanki",
      "noodles",
      "pasta",
      "linguine",
      "orzo",
    ];
    const exclude =
      diet === "vegan"
        ? [...meat, ...fish, ...animal]
        : diet === "vegetarian"
          ? [...meat, ...fish, "parmesan", "pesto"]
          : diet === "pescatarian"
            ? meat
            : [];
    const score = (r: Recipe) =>
      Math.abs((r.defaults.protein * slot[3]) / r.defaults.value - slot[4]) +
      Math.abs(r.defaults.value - slot[3]) / 40 +
      (p.choices?.minutes === "quick" && r.minutes > 15 ? 15 : 0) +
      (plan.type === "endurance"
        ? Math.abs(
            (r.defaults.carbs * slot[3]) / r.defaults.value - (plan.carbs * slot[3]) / plan.calories,
          ) / 3
        : 0);
    const allowed = recipes.filter(
      (r) => r.defaults.value > 0 && !r.ingredients.some((x) => exclude.includes(x.key)),
    );
    const matching = allowed.filter(
      (r) => r.kind === (slot[0] === "morningSnack" ? "afternoonSnack" : slot[0]),
    );
    if (diet === "vegan" && allowed.length) {
      const offset = (day - 1 + plan.schedule.findIndex((item) => item[0] === slot[0])) % allowed.length;
      return [...allowed.slice(offset), ...allowed.slice(0, offset)];
    }
    const pool = matching.sort((a, b) => score(a) - score(b));
    const offset =
      (day - 1 + (slot[0] === "morningSnack" ? 5 : 0) + Object.keys(energy.goals).indexOf(p.plan) * 3) %
      Math.max(1, Math.min(31, pool.length));
    return [...pool.slice(offset), ...pool.slice(0, offset)];
  }
  static portion(recipe: Recipe, kcal: number) {
    const ratio = kcal / recipe.defaults.value;
    const scaled = (n: number) => Math.round(n * ratio * 10) / 10;
    const { protein, carbs, fat, fibre } = recipe.defaults;
    return {
      ...recipe,
      ingredients: recipe.ingredients.map((item) => ({ ...item, grams: scaled(item.grams) })),
      defaults: {
        name: recipe.name,
        value: kcal,
        protein: scaled(protein),
        carbs: scaled(carbs),
        fat: scaled(fat),
        fibre: scaled(fibre),
      },
    };
  }
} satisfies IPlanningService;
