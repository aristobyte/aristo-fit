import type { ThemeMode, Palette } from "@/types";
import { createContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Constants, ThemeService } from "@/services";

type Theme = {
  mode: ThemeMode;
  colors: Palette;
  ready: boolean;
  saving: boolean;
  error: boolean;
  changeTheme: (mode: ThemeMode) => Promise<void>;
};

export const ThemeContext = createContext<Theme>({
  mode: Constants.DEFAULT_THEME,
  colors: ThemeService.palettes[Constants.DEFAULT_THEME],
  ready: true,
  saving: false,
  error: false,
  async changeTheme() {
    throw new Error("ThemeProvider is required.");
  },
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>(Constants.DEFAULT_THEME);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);
  const pending = useRef(false);

  useEffect(function () {
    let active = true;
    async function load() {
      try {
        const saved = await ThemeService.readTheme();
        if (active) setMode(saved);
      } catch {
        // Keep the default palette so the database retry screen remains accessible.
      } finally {
        if (active) setReady(true);
      }
    }
    void load();
    return function () {
      active = false;
    };
  }, []);

  async function changeTheme(next: ThemeMode) {
    if (!ready || pending.current || next === mode) return;
    pending.current = true;
    setSaving(true);
    setError(false);
    setMode(next);
    try {
      await ThemeService.saveTheme(next);
    } catch {
      setMode(mode);
      setError(true);
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }

  return (
    <ThemeContext.Provider
      value={{ mode, colors: ThemeService.palettes[mode], ready, saving, error, changeTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
}
