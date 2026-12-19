import { usePreferences } from "@/context";
import { Constants, Utils, UnitService } from "@/services";
import type { Nutrient, Nutrition, LogEntry, Editor, Equipment, WorkoutType, EntryKind } from "@/types";
import { useRef, useState } from "react";

import { useConfig } from "./useConfig";

import { useContent } from "./useContent";

type LogEditorProps = {
  editor?: Editor;
  save: (entry: Omit<LogEntry, "id">, id?: number) => Promise<void>;
  remove: (id: number) => Promise<void>;
};

export function useLogEditor({ editor, save, remove }: LogEditorProps) {
  const { nutrientKeys, entryStyles, metricStyles } = useConfig();
  const { options, update, saving } = usePreferences();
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
    log: { editor: content },
  } = useContent();
  const [grams, setGrams] = useState<Partial<Record<Nutrient, string>>>({});
  const [name, setName] = useState("");
  const [value, setValue] = useState("");
  const [errorKey, setError] = useState<keyof typeof content | "invalid">();
  const [busy, setBusy] = useState(false);
  const pending = useRef<symbol | null>(null);
  const removableId = editor?.named ? editor.entry?.id : undefined;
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
      initial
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
    const initial = editor.entry ?? editor.defaults;
    const metric = editor.kind === "water" ? "water" : "calories";
    const unchanged =
      initial && !isWeight && String(UnitService.display(options, metric, initial.value)) === value;
    const amount = unchanged
      ? initial.value
      : editor.kind === "exercise" && !value.trim()
        ? 0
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
    const entry = {
      kind,
      name: editor.named ? name.trim() : null,
      value: amount,
      ...nutrition,
    };
    const store = editor.create && !logOnly;
    void submit(
      async function () {
        if (store) {
          if (entry.kind === "budget" || entry.kind === "water" || entry.kind === "weight")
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
      errorKey === "requiredNonNegative" && kind === "water" && options.litres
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
    setGroup,
    equipment,
    setEquipment,
    stored,
    logged,
    notes,
    setNotes,
    entryName: editor?.entry?.name,
    canRemove: removableId !== undefined,
    saveEntry,
    removeEntry,
  };
}
