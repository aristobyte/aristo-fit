import type { ThemeMode, Palette } from "@/types";

export interface IThemeService {
  readonly palettes: Readonly<Record<ThemeMode, Palette>>;
  readTheme(): Promise<ThemeMode>;
  saveTheme(mode: ThemeMode): Promise<void>;
}
