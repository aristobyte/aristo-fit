import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";

import { localDayKey, readLog, removeLogEntry, saveLogEntry } from "@/data/logStorage";
import type { LogEntry } from "@/models";

type Day = { key: string; date: Date };

function today(): Day {
  const date = new Date();
  return { date, key: localDayKey(date) };
}

export function useDailyLog() {
  const [day, setDay] = useState(today);
  const [result, setResult] = useState<{ day: Day; entries: LogEntry[] }>();
  const [failedDay, setFailedDay] = useState<Day>();
  const refresh = useCallback(() => setDay(today()), []);

  useFocusEffect(useCallback(() => {
    refresh();
    const timer = setInterval(() => {
      const current = today();
      setDay((previous) => previous.key === current.key ? previous : current);
    }, 30_000);
    return () => clearInterval(timer);
  }, [refresh]));

  useEffect(() => {
    let active = true;
    readLog(day.key).then(
      (entries) => { if (active) setResult({ day, entries }); },
      () => { if (active) setFailedDay(day); },
    );
    return () => { active = false; };
  }, [day]);

  const entries = result?.day === day ? result.entries : undefined;

  async function save(entry: Omit<LogEntry, "id">, id?: number) {
    const saved = await saveLogEntry(day.key, entry, id);
    setResult((current) => {
      if (current?.day !== day) return current;

      function matches(item: LogEntry) {
        return (
          item.id === saved.id ||
          (saved.name === null && item.kind === saved.kind)
        );
      }

      const next = current.entries.some(matches)
        ? current.entries.map((item) => matches(item) ? saved : item)
        : [...current.entries, saved];
      return { day, entries: next };
    });
  }

  async function remove(id: number) {
    await removeLogEntry(day.key, id);
    setResult((current) => current?.day === day
      ? { day, entries: current.entries.filter((item) => item.id !== id) }
      : current);
  }

  return { date: day.date, entries, failed: failedDay === day, refresh, save, remove };
}
