import { useCalendar, useAchievements } from "@/context";
import type { LogEntry, LogDay } from "@/types";
import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useEffect, useState } from "react";

import { Constants, LogService, Utils } from "@/services";

export function useDailyLog() {
  const achievements = useAchievements();
  const [today, setToday] = useState(Utils.today);
  const { date, select } = useCalendar();
  const day = useMemo(
    function () {
      return date && Utils.localDayKey(date) < today.key
        ? { date, key: Utils.localDayKey(date) }
        : today;
    },
    [date, today],
  );
  function selectDay(next: Date) {
    const key = Utils.localDayKey(next);
    if (key > today.key || key === day.key) return;
    setResult(undefined);
    setFailedDay(undefined);
    select(key === today.key ? undefined : next);
  }
  const [result, setResult] = useState<{ day: LogDay; entries: LogEntry[] }>();
  const [failedDay, setFailedDay] = useState<LogDay>();
  const refresh = useCallback(function () {
    setToday(Utils.today());
  }, []);

  useFocusEffect(
    useCallback(
      function () {
        refresh();
        const timer = setInterval(function () {
          const current = Utils.today();
          setToday(function (previous) {
            return previous.key === current.key ? previous : current;
          });
        }, Constants.DAY_CHECK_INTERVAL);
        return function () {
          clearInterval(timer);
        };
      },
      [refresh],
    ),
  );

  useEffect(
    function () {
      let active = true;
      async function loadLog() {
        try {
          const entries = await LogService.readLog(day.key);
          if (active) setResult({ day, entries });
        } catch {
          if (active) setFailedDay(day);
        }
      }
      void loadLog();
      return function () {
        active = false;
      };
    },
    [day],
  );

  const entries = result?.day === day ? result.entries : undefined;

  async function save(entry: Omit<LogEntry, "id">, id?: number) {
    const saved = await LogService.saveLog(day.key, entry, id);
    achievements.refresh();
    setResult(function (current) {
      if (current?.day !== day) return current;

      return { day, entries: Utils.upsertLogEntry(current.entries, saved) };
    });
  }

  async function remove(id: number) {
    await LogService.removeLog(day.key, id);
    achievements.refresh();
    setResult(function (current) {
      return current?.day === day
        ? {
            day,
            entries: current.entries.filter(function (item) {
              return item.id !== id;
            }),
          }
        : current;
    });
  }

  return { today, selectDay, date: day.date, entries, failed: failedDay === day, refresh, save, remove };
}
