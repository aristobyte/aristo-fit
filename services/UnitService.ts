import type { Preferences } from "@/types";
import type { IUnitService, Quantity } from "./interfaces";
export const UnitService = class UnitService {
  static factor(options: Preferences, key: Quantity) {
    if (key === "calories") return options.kilojoules ? 4.184 : 1;
    if (key === "water") return options.litres ? 0.001 : 1;
    return options[`${key}Mg`] ? 1000 : 1;
  }
  static display(options: Preferences, key: Quantity, value: number) {
    return Number((value * this.factor(options, key)).toFixed(3));
  }
  static parse(options: Preferences, key: Quantity, text: string) {
    const input = text.trim().replace(",", ".");
    const factor = this.factor(options, key);
    const pattern =
      key === "calories" || key === "water"
        ? factor === 1
          ? /^\d+$/
          : /^\d+(?:\.\d{1,3})?$/
        : /^\d+(?:\.\d{1,2})?$/;
    if (!pattern.test(input)) return;
    const value = Number(input) / factor;
    if (value > Number.MAX_SAFE_INTEGER) return;
    return Number(value.toFixed(7));
  }
} satisfies IUnitService;
