import "react-native-gesture-handler/jestSetup";
import { render, screen, fireEvent, waitFor } from "@testing-library/react-native";
import { ContentProvider, PreferencesProvider } from "@/context";
import { LanguagePicker } from "@/components";
import { translations, EN_GB, PL_PL } from "@/content";
import {
  ConfigService,
  ContentService,
  databaseService,
  Queries,
  RecipeService,
  UnitService,
} from "@/services";
import { Constants } from "@/constants";
jest.mock("@gorhom/bottom-sheet", () => ({}));
afterEach(() => jest.restoreAllMocks());
function Picker() {
  return (
    <PreferencesProvider>
      <ContentProvider>
        <LanguagePicker />
      </ContentProvider>
    </PreferencesProvider>
  );
}
it("defaults to Polish, switches live and restores the chosen language and existing preferences", async () => {
  let value = JSON.stringify({ locale: "invalid", favourites: ["meal1"] });
  jest.spyOn(databaseService, "queryOne").mockImplementation(async () => ({ value }));
  jest.spyOn(databaseService, "execute").mockImplementation(async (sql, saved) => {
    expect(sql).toBe(Queries.options.save);
    value = String(saved);
    return { changes: 1, lastInsertRowId: 1 };
  });
  const view = render(<Picker />);
  await waitFor(() => expect(screen.getByText("Polski")).toBeEnabled());
  expect(screen.getByText("Język")).toBeVisible();
  for (const locale of [Constants.Locales.EN_GB, Constants.Locales.DE_DE, Constants.Locales.ES_ES]) {
    fireEvent.press(screen.getByText(EN_GB.languages[locale]));
    expect(await screen.findByText(translations[locale].language)).toBeVisible();
    expect(JSON.parse(value)).toMatchObject({ locale, favourites: ["meal1"] });
  }
  view.unmount();
  render(<Picker />);
  expect(await screen.findByText("Idioma")).toBeVisible();
});
it("preserves every catalogue ID, exercise variant, nutrient amount and logged recipe across languages", () => {
  for (const copy of Object.values(translations)) {
    expect(Object.keys(copy.recipes)).toEqual(Object.keys(EN_GB.recipes));
    expect(Object.keys(copy.ingredients)).toEqual(Object.keys(EN_GB.ingredients));
    for (const key of ["movements", "gymLibrary"] as const) {
      const structure = (c: typeof copy) =>
        c.training[key].map((row) => [
          ...row.slice(0, key === "movements" ? 2 : 3),
          row[row.length - 1].length,
        ]);
      expect(structure(copy)).toEqual(structure(EN_GB));
    }
    const def = ConfigService.defaults.recipes[0];
    const recipe = RecipeService.localize(def, copy);
    expect(recipe.defaults.value).toBe(RecipeService.localize(def, EN_GB).defaults.value);
    expect(ContentService.matchesRecipe(def.id, recipe.name)).toBe(true);
  }
});
it("formats Polish dates, plural forms and energy units", () => {
  const options = { ...ConfigService.defaults.preferences, kilojoules: true };
  const content = PL_PL.measurements(PL_PL, options, (value, key) =>
    UnitService.display(options, key, value),
  );
  expect(content.plan.meal(100, 7)).toBe("418,4 kJ · 7 g białka");
  expect(content.log.date(new Date(2026, 0, 10))).toContain("stycznia");
  expect([1, 2, 12, 22].map(content.extras.resultCount)).toEqual([
    "1 przepis",
    "2 przepisy",
    "12 przepisów",
    "22 przepisy",
  ]);
});

it("keeps recipe titles distinct and preserves duration and numeric instructions per step", () => {
  const numbers = (steps: readonly string[]) => steps.map((step) => step.match(/\d+/g) ?? []);
  const keys = Object.keys(EN_GB.recipes) as (keyof typeof EN_GB.recipes)[];
  for (const copy of Object.values(translations)) {
    expect(new Set(keys.map((k) => copy.recipes[k].name)).size).toBe(keys.length);
    for (const key of keys) {
      const source = EN_GB.recipes[key],
        translated = copy.recipes[key];
      expect(numbers([translated.duration])).toEqual(numbers([source.duration]));
      expect(numbers(translated.steps)).toEqual(numbers(source.steps));
    }
  }
});
