import type { Field } from "@/types";
import type { IContentService } from "./interfaces";
import { translations, type Content, type ContentPath } from "@/content";

export const ContentService = class ContentService {
  static get(content: Content, path: ContentPath): string {
    let value: unknown = content;
    for (const key of path.split(".")) {
      if (!value || typeof value !== "object" || !Object.prototype.hasOwnProperty.call(value, key))
        return path;
      value = (value as Record<string, unknown>)[key];
    }
    return typeof value === "string" ? value : path;
  }

  static matchesRecipe(id: keyof Content["recipes"], name: string | null) {
    return Object.values(translations).some((copy) => copy.recipes[id].name === name);
  }

  static option(content: Content, field: Field, id: string) {
    const path = field.labels?.[id];
    if (path) return this.get(content, path);
    return field.unit ? content.onboarding.measurement(id, this.get(content, field.unit)) : id;
  }
} satisfies IContentService;
