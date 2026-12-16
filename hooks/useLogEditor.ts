import { useRef, useState } from "react";

import type { LogEntry } from "@/models";
import type { Editor } from "@/config";

import { useContent } from "./useContent";

type LogEditorProps = {
  editor?: Editor;
  save: (entry: Omit<LogEntry, "id">, id?: number) => Promise<void>;
  remove: (id: number) => Promise<void>;
};

export function useLogEditor({ editor, save, remove }: LogEditorProps) {
  const {
    log: { editor: content },
  } = useContent();
  const [name, setName] = useState("");
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const pending = useRef<symbol | null>(null);
  const removableId = editor?.named ? editor.entry?.id : undefined;
  const isWeight = editor?.kind === "weight";
  const label = isWeight
    ? content.weight
    : editor?.kind === "water"
      ? content.water
      : editor?.kind === "exercise"
        ? content.burned
        : content.calories;

  function reset(nextEditor: Editor) {
    const initial = nextEditor.entry ?? nextEditor.defaults;
    pending.current = null;
    setName(initial?.name ?? "");
    setValue(initial ? String(initial.value) : "");
    setError("");
    setBusy(false);
  }

  async function submit(
    action: () => Promise<void>,
    errorMessage: string,
    dismiss: () => void,
  ) {
    if (pending.current) return;
    const request = Symbol();
    pending.current = request;
    setBusy(true);
    setError("");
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

  function saveEntry(dismiss: () => void) {
    if (!editor) return;
    const raw = value.trim().replace(",", ".");
    const amount = Number(raw);
    const valid = isWeight
      ? /^\d+(?:\.\d{1,2})?$/.test(raw) && Number.isFinite(amount)
      : /^\d+$/.test(raw) && Number.isSafeInteger(amount);
    const positive = isWeight || editor.kind === "budget";

    if (editor.named && !name.trim()) {
      setError(content.nameRequired);
      return;
    }
    if (!valid || (positive && amount <= 0)) {
      setError(
        isWeight
          ? content.invalidWeight
          : positive
            ? content.requiredPositive
            : content.requiredNonNegative,
      );
      return;
    }

    void submit(
      () =>
        save(
          {
            kind: editor.kind,
            name: editor.named ? name.trim() : null,
            value: amount,
          },
          editor.entry?.id,
        ),
      content.saveError,
      dismiss,
    );
  }

  function removeEntry(dismiss: () => void) {
    if (removableId !== undefined) {
      void submit(() => remove(removableId), content.removeError, dismiss);
    }
  }

  function clearError() {
    setError("");
  }

  return {
    named: editor?.named ?? false,
    reset,
    name,
    setName,
    value,
    setValue,
    label,
    isWeight,
    error,
    clearError,
    busy,
    canRemove: removableId !== undefined,
    saveEntry,
    removeEntry,
  };
}
