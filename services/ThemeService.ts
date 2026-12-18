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
    const { CHARCOAL, WHITE, CRIMSON, FLAME, TANGERINE, GOLD } = Constants.Colors;
    const background = dark ? Utils.darken(CHARCOAL, 0.3) : Utils.lighten(TANGERINE, 0.95);
    const text = dark ? WHITE : CHARCOAL;
    const surface = dark ? CHARCOAL : WHITE;
    const accent = dark ? TANGERINE : Utils.darken(FLAME, 0.32);
    return {
      background,
      surface,
      text,
      accent,
      onAccent: background,
      secondaryText: Utils.mix(text, background, 0.2),
      mutedText: Utils.mix(text, background, 0.34),
      border: Utils.mix(surface, text, 0.15),
      outline: Utils.mix(surface, text, 0.53),
      selected: Utils.mix(surface, accent, 0.13),
      shadow: Constants.Colors.BLACK,
      backdrop: Constants.Colors.BLACK + "99",
      transparent: Constants.Colors.TRANSPARENT,
      crimson: dark ? Utils.lighten(CRIMSON, 0.27) : Utils.darken(CRIMSON, 0.13),
      flame: dark ? Utils.lighten(FLAME, 0.14) : Utils.darken(FLAME, 0.28),
      tangerine: dark ? TANGERINE : Utils.darken(TANGERINE, 0.38),
      gold: dark ? GOLD : Utils.darken(GOLD, 0.5),
      mint: Utils.themeTone(mode, Constants.Colors.MINT),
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
