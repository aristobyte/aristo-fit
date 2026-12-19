import { useMemo, useContext } from "react";
import type { ContentPath } from "@/content";
import { usePreferences, ContentContext } from "@/context";
import { UnitService, ContentService } from "@/services";

export function useContent() {
  const content = useContext(ContentContext);
  const { options } = usePreferences();
  return useMemo(
    function () {
      return content.measurements(content, options, (value, key) =>
        UnitService.display(options, key, value),
      );
    },
    [content, options],
  );
}

export function useTranslation() {
  const content = useContent();
  return function (key: ContentPath) {
    return ContentService.get(content, key);
  };
}
