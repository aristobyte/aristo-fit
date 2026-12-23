import { Constants, type Locale } from "@/constants";
import { EN_GB } from "./en-gb";
import { PL_PL } from "./pl-pl";
import { DE_DE } from "./de-de";
import { ES_ES } from "./es-es";
import { RU_RU } from "./ru-ru";

type English = typeof EN_GB;
type Training = English["training"];
type Movement = Training["movements"][number];
type Gym = Training["gymLibrary"][number];
export type Content = Omit<English, "training"> & {
  training: Omit<Training, "movements" | "gymLibrary"> & {
    movements: readonly (readonly [
      Movement[0],
      Movement[1],
      string,
      string,
      readonly (readonly [string, string])[],
    ])[];
    gymLibrary: readonly (readonly [Gym[0], Gym[1], Gym[2], string, string, readonly string[]])[];
  };
};
export { EN_GB, PL_PL, ES_ES, DE_DE, RU_RU };
export const translations: Record<Locale, Content> = {
  [Constants.Locales.PL_PL]: PL_PL,
  [Constants.Locales.EN_GB]: EN_GB,
  [Constants.Locales.ES_ES]: ES_ES,
  [Constants.Locales.DE_DE]: DE_DE,
  [Constants.Locales.RU_RU]: RU_RU,
};

type TextPaths<T> = {
  [K in keyof T & string]: T[K] extends string
    ? K
    : T[K] extends Record<string, unknown>
      ? `${K}.${TextPaths<T[K]>}`
      : never;
}[keyof T & string];

export type ContentPath = TextPaths<Content>;
