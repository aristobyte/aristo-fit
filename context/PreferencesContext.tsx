import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Preferences } from "@/types";
import { Constants, ConfigService, databaseService, Queries } from "@/services";
import type { PreferenceValueRow } from "@/models";

type State = {
  loading: boolean;
  operation?: string;
  options: Preferences;
  saving: boolean;
  error: boolean;
  update: (patch: Partial<Preferences>) => Promise<boolean>;
  toggle: (list: "workouts" | "favourites" | "shopping", id: string) => void;
};

const defaults = ConfigService.defaults.preferences;
const PreferencesContext = createContext<State>({
  loading: false,
  options: defaults,
  saving: false,
  error: false,
  async update() {
    return false;
  },
  toggle() {},
});

export function usePreferences() {
  return useContext(PreferencesContext);
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [operation, setOperation] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [options, setOptions] = useState(defaults);
  const [saving, setSaving] = useState(true);
  const [error, setError] = useState(false);
  const pending = useRef(true);
  useEffect(function () {
    let active = true;
    async function read() {
      try {
        const row = await databaseService.queryOne<PreferenceValueRow>(Queries.options.read);
        if (!active || !row) return;
        const saved = JSON.parse(row.value);
        const next = { ...defaults };
        for (const key of Object.keys(defaults) as (keyof Preferences)[]) {
          const value = saved[key];
          if (key === "locale") {
            if (Object.values(Constants.Locales).includes(value)) next.locale = value;
          } else if (key === "shoppingPortions") {
            if (value && typeof value === "object")
              next.shoppingPortions = Object.fromEntries(
                Object.entries(value).filter(([, n]) => typeof n === "number" && n > 0 && n <= 7000),
              ) as Record<string, number>;
          } else if (key === "swaps") {
            if (value && typeof value === "object")
              next.swaps = Object.fromEntries(
                Object.entries(value).filter(([, v]) => typeof v === "string"),
              ) as Record<string, string>;
          } else if (key === "details") {
            if (value && typeof value === "object")
              next.details = Object.fromEntries(
                Object.entries(value).filter(([, v]) => typeof v === "string"),
              );
          } else if (key === "templates") {
            if (Array.isArray(value))
              next.templates = value.filter(
                (t) =>
                  t &&
                  Object.prototype.hasOwnProperty.call(ConfigService.defaults.entryStyles, t.kind) &&
                  typeof t.name === "string" &&
                  typeof t.key === "string" &&
                  typeof t.notes === "string" &&
                  Number.isFinite(t.value) &&
                  t.value >= 0,
              );
          } else if (key === "workouts" || key === "favourites" || key === "shopping") {
            if (Array.isArray(value)) next[key] = value.filter((v) => typeof v === "string");
          } else if (key === "rating") {
            if (Number.isInteger(value) && value >= 0 && value <= 5) next.rating = value;
          } else if (typeof value === "boolean") next[key] = value;
        }
        setOptions(next);
      } catch {
        if (active) setError(true);
      } finally {
        if (active) {
          setLoading(false);
          pending.current = false;
          setSaving(false);
        }
      }
    }
    void read();
    return function () {
      active = false;
    };
  }, []);
  async function update(patch: Partial<Preferences>) {
    if (pending.current) return false;
    pending.current = true;
    setOperation(Object.keys(patch)[0]);
    setSaving(true);
    setError(false);
    const next = { ...options, ...patch };
    try {
      await databaseService.execute(Queries.options.save, JSON.stringify(next));
      setOptions(next);
      return true;
    } catch {
      setError(true);
      return false;
    } finally {
      setOperation(undefined);
      pending.current = false;
      setSaving(false);
    }
  }
  function toggle(list: "workouts" | "favourites" | "shopping", id: string) {
    const values = options[list];
    void update({
      [list]: values.includes(id) ? values.filter((value) => value !== id) : [...values, id],
    });
  }
  return (
    <PreferencesContext.Provider value={{ operation, loading, options, saving, error, update, toggle }}>
      {children}
    </PreferencesContext.Provider>
  );
}
