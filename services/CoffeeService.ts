import type { CoffeeServing } from "@/types";
import { Constants } from "./Constants";

export class CoffeeService {
  static read(session?: string | null): CoffeeServing {
    const { defaultSize, sizes, milkShares } = Constants.Coffee;
    try {
      const serving = JSON.parse(session ?? "{}") as CoffeeServing;
      if (
        sizes.some((size) => size === serving.ml) &&
        (serving.milkPercent === 0 || milkShares.some((share) => share === serving.milkPercent))
      ) {
        return serving;
      }
    } catch {
      // Invalid or absent serving metadata falls back to the default cup.
    }
    return { ml: defaultSize, milkPercent: 0 };
  }

  static calories({ ml, milkPercent }: CoffeeServing) {
    const milk = (ml * milkPercent) / 100;
    const brewedCoffee = ml - milk;
    return Math.round(
      (brewedCoffee * Constants.Coffee.coffeeKcalPer100ml +
        milk * Constants.Coffee.milkKcalPer100ml) /
        100,
    );
  }
}
