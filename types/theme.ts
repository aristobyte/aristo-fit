import type { Constants } from "@/services";
import type { EnumValue } from "./enum";
export type ThemeMode = EnumValue<typeof Constants.Themes>;

export interface Palette {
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
}
