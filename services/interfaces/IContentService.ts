import type { Field } from "@/types";
import type { Content, ContentPath } from "@/content";

export interface IContentService {
  matchesRecipe(id: keyof Content["recipes"], name: string | null): boolean;
  get(content: Content, path: ContentPath): string;
  option(content: Content, field: Field, id: string): string;
}
