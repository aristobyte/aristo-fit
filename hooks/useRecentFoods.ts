import type { RecentFood } from "@/types";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";

import { LogService } from "@/services";

export function useRecentFoods() {
  const [foods, setFoods] = useState<RecentFood[]>();
  const [request, setRequest] = useState(0);
  const [failedRequest, setFailedRequest] = useState<number>();
  const reload = useCallback(function () {
    setRequest(function (value) {
      return value + 1;
    });
  }, []);
  useFocusEffect(reload);

  useEffect(
    function () {
      let active = true;
      async function loadFoods() {
        try {
          const items = await LogService.readRecentFoods();
          if (active) setFoods(items);
        } catch {
          if (active) setFailedRequest(request);
        }
      }
      void loadFoods();
      return function () {
        active = false;
      };
    },
    [request],
  );

  return { foods, failed: failedRequest === request, reload };
}
