import type { PreferenceValueRow } from "@/models";
import type { ThemeMode } from "@/types";
import { Constants } from "./Constants";
import { Utils } from "./Utils";
import { databaseService } from "./DatabaseService";
import { Queries } from "./Queries";

import type { IThemeService } from "./interfaces";

export const ThemeService = class ThemeService {
  private static palette(mode: ThemeMode) {
    const dark = mode === Constants.Themes.DARK;
    const { INK, CHARCOAL, WHITE, CRIMSON, FLAME, TANGERINE, GOLD } = Constants.Colors;
    const background = dark ? INK : Utils.lighten(INK, 0.965);
    const text = dark ? Utils.lighten(INK, 0.97) : CHARCOAL;
    const surface = dark ? Utils.lighten(INK, 0.055) : WHITE;
    const accent = dark ? Utils.lighten(TANGERINE, 0.16) : Utils.darken(FLAME, 0.32);
    const crimson = dark ? Utils.lighten(CRIMSON, 0.39) : Utils.darken(CRIMSON, 0.21);
    return {
      background,
      surface,
      text,
      accent,
      onAccent: dark ? INK : WHITE,
      secondaryText: Utils.mix(text, background, 0.24),
      mutedText: Utils.mix(text, background, 0.34),
      border: Utils.mix(surface, text, 0.15),
      outline: Utils.mix(surface, text, 0.53),
      selected: Utils.mix(surface, accent, 0.11),
      shadow: Constants.Colors.BLACK,
      backdrop: Constants.Colors.BLACK + "99",
      transparent: Constants.Colors.TRANSPARENT,
      crimson,
      dangerSurface: Utils.mix(surface, crimson, 0.12),
      flame: dark ? Utils.lighten(FLAME, 0.14) : Utils.darken(FLAME, 0.28),
      tangerine: dark ? TANGERINE : Utils.darken(TANGERINE, 0.38),
      gold: dark ? GOLD : Utils.darken(GOLD, 0.5),
      mint: Utils.themeTone(mode, Constants.Colors.MINT),
      rose: dark ? Constants.Colors.ROSE : Utils.darken(Constants.Colors.ROSE, 0.41),
      violet: dark ? Constants.Colors.VIOLET : Utils.darken(Constants.Colors.VIOLET, 0.42),
      sky: Utils.themeTone(mode, Constants.Colors.SKY),
    };
  }

  static readonly palettes = {
    [Constants.Themes.DARK]: ThemeService.palette(Constants.Themes.DARK),
    [Constants.Themes.LIGHT]: ThemeService.palette(Constants.Themes.LIGHT),
  };

  static async readTheme(): Promise<ThemeMode> {
    const row = await databaseService.queryOne<PreferenceValueRow>(Queries.theme.read);
    return (
      Object.values(Constants.Themes).find((mode) => mode === row?.value) ?? Constants.DEFAULT_THEME
    );
  }

  static async saveTheme(mode: ThemeMode) {
    await databaseService.execute(Queries.theme.save, mode);
  }
} satisfies IThemeService;
