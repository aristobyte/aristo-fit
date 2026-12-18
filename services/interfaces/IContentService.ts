import type { Field } from "@/types";
import type { Content, ContentPath } from "@/content";

export interface IContentService {
  get(content: Content, path: ContentPath): string;
  option(content: Content, field: Field, id: string): string;
}
