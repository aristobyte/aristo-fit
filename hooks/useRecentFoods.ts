import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";

import { readRecentFoods } from "@/data/logStorage";
import type { RecentFood } from "@/models";

export function useRecentFoods() {
  const [foods, setFoods] = useState<RecentFood[]>();
  const [request, setRequest] = useState(0);
  const [failedRequest, setFailedRequest] = useState<number>();
  const reload = useCallback(() => setRequest((value) => value + 1), []);
  useFocusEffect(reload);

  useEffect(() => {
    let active = true;
    readRecentFoods().then(
      (items) => { if (active) setFoods(items); },
      () => { if (active) setFailedRequest(request); },
    );
    return () => { active = false; };
  }, [request]);

  return { foods, failed: failedRequest === request, reload };
}
