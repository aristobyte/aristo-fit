import { EN_GB } from "./en-gb";

export type Content = typeof EN_GB;
export { EN_GB };

type TextPaths<T> = {
  [K in keyof T & string]: T[K] extends string
    ? K
    : T[K] extends Record<string, unknown>
      ? `${K}.${TextPaths<T[K]>}`
      : never;
}[keyof T & string];

export type ContentPath = TextPaths<Content>;
