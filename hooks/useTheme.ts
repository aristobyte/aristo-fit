import type { Palette } from "@/types";
import { useContext } from "react";
import { ThemeContext } from "@/context";
import { ThemeService } from "@/services";

export function useTheme() {
  return useContext(ThemeContext);
}

export function createThemedStyles<T>(create: (colors: Palette) => T) {
  const styles = {
    dark: create(ThemeService.palettes.dark),
    light: create(ThemeService.palettes.light),
  };
  return function useStyles() {
    return styles[useTheme().mode];
  };
}
