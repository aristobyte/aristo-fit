import { useSelection, usePreferences } from "@/context";
import { PlanningService, Constants, Utils, UnitService, CoffeeService } from "@/services";
import type { CoffeeServing, Nutrient, Nutrition, LogEntry, Editor, Equipment, WorkoutType, EntryKind } from "@/types";
import { useRef, useState } from "react";

import { useConfig } from "./useConfig";

import { useContent } from "./useContent";

type LogEditorProps = {
  editor?: Editor;
  dayWeight?: number;
  save: (entry: Omit<LogEntry, "id">, id?: number) => Promise<void>;
  remove: (id: number) => Promise<void>;
};

export function useLogEditor({ editor, save, remove, dayWeight }: LogEditorProps) {
  const { nutrientKeys, entryStyles, metricStyles } = useConfig();
  const { options, update, saving } = usePreferences();
  const { profile } = useSelection();
  const { planner } = useContent();
  const [session, setSession] = useState(() => PlanningService.session());
  const weight = dayWeight ?? profile?.weight ?? Number(options.details.weight);
  const suggested = PlanningService.burn(session, weight);
  const timed = session.mode === "cardio" || session.mode === "stretch";
  const [group, setGroup] = useState<WorkoutType>("general");
  const [equipment, setEquipment] = useState<Equipment>();
  const [stored, setStored] = useState(false);
  const [logged, setLogged] = useState(false);
  const [notes, setNotes] = useState("");
  const [meal, setMeal] = useState<Exclude<EntryKind, "exercise">>();
  const kind = meal ?? editor?.kind ?? "budget";
  const style = { ...entryStyles, ...metricStyles }[kind];
  const {
    unit,
    settings,
    nutrition: nutritionCopy,
    log: { editor: content, kinds },
  } = useContent();
  const [grams, setGrams] = useState<Partial<Record<Nutrient, string>>>({});
  const [coffee, setCoffee] = useState<CoffeeServing>(() => CoffeeService.read());
  const [name, setName] = useState("");
  const [value, setValue] = useState("");
  const [errorKey, setError] = useState<keyof typeof content | "invalid" | "invalidSession">();
  const [busy, setBusy] = useState(false);
  const pending = useRef<symbol | null>(null);
  const removableId = editor?.named || editor?.kind === "coffee" ? editor.entry?.id : undefined;
  const isWeight = editor?.kind === Constants.MetricKinds.WEIGHT;
  const label = isWeight
    ? content.weight
    : editor?.kind === Constants.MetricKinds.WATER
      ? content.water
      : editor?.kind === Constants.EntryKinds.EXERCISE
        ? content.burned
        : content.calories;

  function reset(nextEditor: Editor) {
    const initial = nextEditor.entry ?? nextEditor.defaults;
    pending.current = null;
    setCoffee(CoffeeService.read(nextEditor.kind === "coffee" ? initial?.session : undefined));
    setSession(
      PlanningService.session(nextEditor.exerciseId, nextEditor.sessionMinutes, initial?.session),
    );
    setGroup("general");
    setEquipment(undefined);
    setMeal(undefined);
    setStored(false);
    setLogged(false);
    setNotes(nextEditor.notes ?? "");
    setGrams(
      Object.fromEntries(
        nutrientKeys.map(function (key) {
          return [
            key,
            initial?.[key] == null ? "" : String(UnitService.display(options, key, initial[key])),
          ];
        }),
      ),
    );
    setName(initial?.name ?? "");
    setValue(
      initial &&
        !(
          nextEditor.kind === "exercise" &&
          ((!nextEditor.entry && !initial.value) ||
            (weight && PlanningService.session(undefined, undefined, initial.session).estimated))
        )
        ? String(
            nextEditor.kind === "weight"
              ? initial.value
              : UnitService.display(
                  options,
                  nextEditor.kind === "water" ? "water" : "calories",
                  initial.value,
                ),
          )
        : "",
    );
    setError(undefined);
    setBusy(false);
  }

  async function submit(
    action: () => Promise<void>,
    errorMessage: keyof typeof content,
    dismiss: () => void,
  ) {
    if (pending.current) return;
    const request = Symbol();
    pending.current = request;
    setBusy(true);
    setError(undefined);
    try {
      await action();
      if (pending.current === request) dismiss();
    } catch {
      if (pending.current !== request) return;
      setError(errorMessage);
      pending.current = null;
      setBusy(false);
    }
  }

  function saveEntry(dismiss: () => void, logOnly = false) {
    if (!editor) return;
    if (editor.kind === "coffee") {
      void submit(
        () => save({ kind: "coffee", name: "coffee", value: CoffeeService.calories(coffee), session: JSON.stringify(coffee) }, editor.entry?.id),
        "saveError",
        dismiss,
      );
      return;
    }
    const initial = editor.entry ?? editor.defaults;
    const metric = editor.kind === "water" ? "water" : "calories";
    const unchanged =
      initial && !isWeight && String(UnitService.display(options, metric, initial.value)) === value;
    const amount = unchanged
      ? initial.value
      : editor.kind === "exercise" && !value.trim()
        ? (suggested ?? 0)
        : isWeight
          ? Utils.parseLogNumber(value, true)
          : UnitService.parse(options, editor.kind === "water" ? "water" : "calories", value);
    const positive = isWeight || editor.kind === Constants.MetricKinds.BUDGET;

    if (editor.named && !name.trim()) {
      setError("nameRequired");
      return;
    }
    if (amount === undefined || (positive && amount <= 0)) {
      setError(isWeight ? "invalidWeight" : positive ? "requiredPositive" : "requiredNonNegative");
      return;
    }

    const nutrition: Nutrition = {};
    if (editor.named && editor.kind !== Constants.EntryKinds.EXERCISE) {
      for (const key of nutrientKeys) {
        const input = grams[key]?.trim();
        if (!input) {
          if (editor.entry?.[key] != null) nutrition[key] = null;
          continue;
        }
        const original = initial?.[key];
        const gramsValue =
          original != null && String(UnitService.display(options, key, original)) === input
            ? original
            : UnitService.parse(options, key, input);
        if (gramsValue === undefined) {
          setError("invalid");
          return;
        }
        nutrition[key] = gramsValue;
      }
    }
    if (kind === "exercise") {
      const valid = (v: string) => /^\d+(?:[.,]\d{1,2})?$/.test(v);
      if (
        (!timed && ![session.sets, session.reps].every((v) => /^\d+$/.test(v) && +v > 0)) ||
        ((timed || session.minutes) &&
          (!valid(session.minutes) ||
            Number(session.minutes.replace(",", ".")) <= 0 ||
            Number(session.minutes.replace(",", ".")) > 1440)) ||
        (session.load && !valid(session.load)) ||
        (session.distance && !valid(session.distance))
      ) {
        setError("invalidSession");
        return;
      }
    }
    const entry = {
      ...(kind === "exercise"
        ? { session: JSON.stringify({ ...session, estimated: !value.trim() }) }
        : {}),
      kind,
      name: editor.named ? name.trim() : null,
      value: amount,
      ...nutrition,
    };
    const store = editor.create && !logOnly;
    void submit(
      async function () {
        if (store) {
          if (entry.kind === "budget" || entry.kind === "water" || entry.kind === "weight" || entry.kind === "coffee")
            throw new Error();
          const template = {
            ...entry,
            kind: entry.kind,
            name: name.trim(),
            notes: notes.trim(),
            key: String(Date.now()),
            ...(entry.kind === "exercise" ? { group, equipment } : {}),
          };
          if (!(await update({ templates: [template, ...options.templates] }))) throw new Error();
        } else await save(entry, editor.entry?.id);
      },
      "saveError",
      function () {
        if (!editor.create) return dismiss();
        pending.current = null;
        setBusy(false);
        if (store) setStored(true);
        else setLogged(true);
      },
    );
  }

  function removeEntry(dismiss: () => void) {
    if (removableId !== undefined) {
      void submit(
        function () {
          return remove(removableId);
        },
        "removeError",
        dismiss,
      );
    }
  }

  function clearError() {
    setError(undefined);
  }

  return {
    coffee,
    setCoffee,
    coffeeCalories: CoffeeService.calories(coffee),
    session,
    setSession,
    timed,
    weight,
    suggested:
      suggested == null ? undefined : String(UnitService.display(options, "calories", suggested)),
    grams,
    setGrams,
    food: editor?.named && editor.kind !== Constants.EntryKinds.EXERCISE,
    named: editor?.named ?? false,
    reset,
    name,
    setName,
    value,
    setValue,
    label,
    unit,
    decimal: isWeight || (kind === "water" ? options.litres : options.kilojoules),
    addWater(ml: number) {
      setValue(
        String(
          UnitService.display(options, "water", (UnitService.parse(options, "water", value) ?? 0) + ml),
        ),
      );
    },
    isWeight,
    error:
      errorKey === "invalidSession"
        ? planner.invalid
        : errorKey === "requiredNonNegative" && kind === "water" && options.litres
          ? settings.waterError
          : errorKey === "requiredNonNegative" && kind !== "water" && options.kilojoules
            ? settings.energyValue
            : errorKey === "invalid"
              ? nutritionCopy.invalid
              : errorKey
                ? content[errorKey]
                : "",
    clearError,
    busy: busy || !!(editor?.create && saving),
    style,
    kind,
    create: editor?.create,
    setMeal,
    group,
    setGroup(next: WorkoutType) {
      setGroup(next);
      if (next === "cardio" || next === "mobility")
        setSession(PlanningService.session(next === "cardio" ? "run-0" : "reach-0"));
    },
    equipment,
    setEquipment,
    stored,
    logged,
    notes,
    setNotes,
    entryName: editor?.kind === "coffee" ? kinds.coffee : editor?.entry?.name,
    canRemove: removableId !== undefined,
    saveEntry,
    removeEntry,
  };
}
