import { usePreferences } from "@/context";
import { Constants, Utils } from "@/services";
import type { Nutrient, Nutrition, LogEntry, Editor } from "@/types";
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
  const [stored, setStored] = useState(false);
  const [logged, setLogged] = useState(false);
  const [notes, setNotes] = useState("");
  const kind = editor?.kind ?? "budget";
  const style = { ...entryStyles, ...metricStyles }[kind];
  const {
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
    setStored(false);
    setLogged(false);
    setNotes(nextEditor.notes ?? "");
    setGrams(
      Object.fromEntries(
        nutrientKeys.map(function (key) {
          return [key, String(initial?.[key] ?? "")];
        }),
      ),
    );
    setName(initial?.name ?? "");
    setValue(initial ? String(initial.value) : "");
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
    const amount =
      editor.kind === "exercise" && !value.trim() ? 0 : Utils.parseLogNumber(value, isWeight);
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
        const gramsValue = Utils.parseLogNumber(input, true);
        if (gramsValue === undefined) {
          setError("invalid");
          return;
        }
        nutrition[key] = gramsValue;
      }
    }
    const entry = {
      kind: editor.kind,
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
    isWeight,
    error: errorKey === "invalid" ? nutritionCopy.invalid : errorKey ? content[errorKey] : "",
    clearError,
    busy: busy || !!(editor?.create && saving),
    style,
    kind,
    create: editor?.create,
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
