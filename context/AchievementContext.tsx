import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { databaseService, Queries, Utils } from "@/services";
import type { PreferenceValueRow } from "@/models";
import { usePreferences } from "./PreferencesContext";
import { useSelection } from "./JourneyContext";
import { ConfigContext } from "./ConfigContext";

const AchievementContext = createContext({
  loggedDays: new Set<string>(),
  earned: [] as string[],
  pending: [] as string[],
  blocked: false,
  refresh() {},
  block(_open: boolean) {},
  acknowledge() {},
});
export function useAchievements() {
  return useContext(AchievementContext);
}

export function AchievementProvider({ children }: { children: ReactNode }) {
  const { options, saving } = usePreferences();
  const { profile, plan } = useSelection();
  const { badges } = useContext(ConfigContext);
  const [revision, reload] = useState(0);
  const [loggedDays, setLoggedDays] = useState(new Set<string>());
  const [earned, setEarned] = useState<string[]>([]);
  const [pending, queue] = useState<string[]>([]);
  const [sheets, setSheets] = useState(0);
  const refresh = useCallback(function () {
    reload((n) => n + 1);
  }, []);
  const block = useCallback(function (open: boolean) {
    setSheets((n) => n + (open ? 1 : -1));
  }, []);
  useEffect(
    function () {
      if (saving) return;
      let active = true;
      async function check() {
        try {
          const [record, rows] = await Promise.all([
            databaseService.queryOne<PreferenceValueRow>(Queries.achievements.read),
            databaseService.readAll("daily_log"),
          ]);
          if (!active) return;
          setLoggedDays(new Set(rows.filter(Utils.isLoggedEntry).map((row) => row.day)));
          const previous: string[] = record ? JSON.parse(record.value) : [];
          const progress = Utils.badgeProgress(rows, options, profile, plan);
          const fresh = badges.flatMap(({ key, goals }) =>
            goals.flatMap((goal, tier) =>
              progress[key] >= goal && !previous.includes(key + tier) ? [key + tier] : [],
            ),
          );
          const all = [...previous, ...fresh];
          setEarned(all);
          if (!record || fresh.length) {
            await databaseService.execute(Queries.achievements.save, JSON.stringify(all));
            if (record && fresh.length)
              queue((old) => [...old, ...fresh.filter((id) => !old.includes(id))]);
          }
        } catch {
          if (active) retry = setTimeout(refresh, 10000);
        }
      }
      let retry: ReturnType<typeof setTimeout> | undefined;
      void check();
      return function () {
        active = false;
        clearTimeout(retry);
      };
    },
    [revision, saving, options, profile, plan, badges, refresh],
  );
  return (
    <AchievementContext.Provider
      value={{
        loggedDays,
        earned,
        pending,
        refresh,
        blocked: sheets > 0,
        block,
        acknowledge: function () {
          queue((items) => items.slice(1));
        },
      }}
    >
      {children}
    </AchievementContext.Provider>
  );
}
