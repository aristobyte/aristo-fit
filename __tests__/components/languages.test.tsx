import { render, screen, fireEvent, waitFor } from "@testing-library/react-native";
import { ContentProvider, PreferencesProvider } from "@/context";
import { LanguagePicker } from "@/components";
import { translations, EN_GB } from "@/content";
import { databaseService, Queries } from "@/services";
import { Constants } from "@/constants";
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
  for (const locale of [Constants.Locales.EN_GB, Constants.Locales.DE_DE, Constants.Locales.ES_ES, Constants.Locales.RU_RU]) {
    fireEvent.press(screen.getByText(EN_GB.languages[locale]));
    expect(await screen.findByText(translations[locale].language)).toBeVisible();
    expect(JSON.parse(value)).toMatchObject({ locale, favourites: ["meal1"] });
  }
  view.unmount();
  render(<Picker />);
  expect(await screen.findByText("Язык")).toBeVisible();
});
