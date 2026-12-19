import "react-native-gesture-handler/jestSetup";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";
import { PreferencesProvider } from "@/context";
import { ShoppingList, DailyLog, RecipeDetails } from "@/components";
import { databaseService, LogService, Queries } from "@/services";
import { EN_GB } from "@/content";
const mockPush = jest.fn();
jest.mock("expo-router", () => ({ useFocusEffect: jest.fn(), useRouter: () => ({ push: mockPush }) }));
jest.mock("@gorhom/bottom-sheet", () => ({}));
afterEach(() => {
  jest.restoreAllMocks();
});
it("saves a dish and adds its ingredients to a list that survives a remount", async () => {
  let saved = JSON.stringify({});
  jest.spyOn(LogService, "readLog").mockResolvedValue([]);
  jest.spyOn(databaseService, "queryOne").mockResolvedValue({
    get value() {
      return saved;
    },
  });
  jest.spyOn(databaseService, "execute").mockImplementation(async (sql, value) => {
    expect(sql).toBe(Queries.options.save);
    saved = String(value);
    return { changes: 1, lastInsertRowId: 1 };
  });
  const provider = render(
    <SafeAreaInsetsContext.Provider value={{ top: 0, right: 0, left: 0, bottom: 0 }}>
      <PreferencesProvider>
        <DailyLog>
          <RecipeDetails id="meal1" />
        </DailyLog>
      </PreferencesProvider>
    </SafeAreaInsetsContext.Provider>,
  );
  await screen.findByText(EN_GB.recipes.meal1.name);
  fireEvent.press(screen.getByText(EN_GB.extras.save));
  expect(await screen.findByText(EN_GB.extras.unsave)).toBeVisible();
  fireEvent.press(screen.getByText(EN_GB.extras.addList));
  expect(await screen.findByText(EN_GB.extras.removeList)).toBeVisible();
  expect(JSON.parse(saved)).toMatchObject({ shopping: ["meal1"], favourites: ["meal1"] });
  provider.unmount();
  render(
    <PreferencesProvider>
      <ShoppingList />
    </PreferencesProvider>,
  );
  expect(await screen.findByText(EN_GB.ingredients.egg)).toBeVisible();
  fireEvent.press(screen.getByText(EN_GB.ingredients.egg));
  expect(screen.getByRole("checkbox", { checked: true })).toBeVisible();
  fireEvent.press(screen.getByLabelText(EN_GB.extras.removeList + " · " + EN_GB.recipes.meal1.name));
  await waitFor(() => expect(screen.queryByText(EN_GB.ingredients.egg)).toBeNull());
  expect(JSON.parse(saved)).toMatchObject({ shopping: [], favourites: ["meal1"] });
});
