import { useContext } from "react";
import type { ContentPath } from "@/content";
import { ContentContext } from "@/context";
import { ContentService } from "@/services";

export function useContent() {
  return useContext(ContentContext);
}

export function useTranslation() {
  const content = useContent();
  return function (key: ContentPath) {
    return ContentService.get(content, key);
  };
}
