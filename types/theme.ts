import type { Constants } from "@/services";
import type { EnumValue } from "./enum";
export type ThemeMode = EnumValue<typeof Constants.Themes>;

export type AccentTone = "accent" | "gold" | "mint" | "sky" | "rose" | "violet";

export interface Palette {
  rose: string;
  violet: string;
  background: string;
  surface: string;
  text: string;
  accent: string;
  onAccent: string;
  secondaryText: string;
  mutedText: string;
  border: string;
  outline: string;
  selected: string;
  shadow: string;
  backdrop: string;
  transparent: string;
  flame: string;
  tangerine: string;
  gold: string;
  mint: string;
  sky: string;
  crimson: string;
  dangerSurface: string;
}
