import { Alert, Share } from "react-native";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";
import { PreferencesProvider } from "@/context";
import { ShoppingList, DailyLog, RecipeDetails } from "@/components";
import { databaseService, LogService, Queries } from "@/services";
import { EN_GB } from "@/content";
const mockPush = jest.fn();
jest.mock("expo-router", () => ({ useFocusEffect: jest.fn(), useRouter: () => ({ push: mockPush }) }));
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
  const remove = await screen.findByLabelText(EN_GB.extras.removeList + " · " + EN_GB.recipes.meal1.name);
  await waitFor(() => expect(remove).toBeEnabled());
  await act(async () => {
    fireEvent.press(remove);
  });
  await waitFor(() => {
    expect(JSON.parse(saved)).toMatchObject({ shopping: [], favourites: ["meal1"] });
    expect(screen.queryByText(EN_GB.ingredients.egg)).toBeNull();
  });
});

it("shares checked ingredients and clears portions only after confirmation", async () => {
  const initial = { shopping: ["meal1"], shoppingPortions: { meal1: 400 }, favourites: ["meal1"] };
  jest.spyOn(databaseService, "queryOne").mockResolvedValue({ value: JSON.stringify(initial) });
  const write = jest
    .spyOn(databaseService, "execute")
    .mockResolvedValue({ changes: 1, lastInsertRowId: 1 });
  const share = jest.spyOn(Share, "share").mockResolvedValue({ action: Share.sharedAction });
  const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
  render(
    <PreferencesProvider>
      <ShoppingList />
    </PreferencesProvider>,
  );
  fireEvent.press(await screen.findByText(EN_GB.ingredients.egg));
  fireEvent.press(screen.getByText(EN_GB.extras.shareList));
  expect(share).toHaveBeenCalledWith({ message: expect.stringContaining("✓ " + EN_GB.ingredients.egg) });
  fireEvent.press(screen.getByText(EN_GB.extras.clearList));
  expect(write).not.toHaveBeenCalled();
  const action = alert.mock.calls[0][2]?.find((button) => button.style === "destructive");
  await act(async () => {
    action?.onPress?.();
  });
  expect(JSON.parse(String(write.mock.calls[0][1]))).toMatchObject({
    ...initial,
    shopping: [],
    shoppingPortions: {},
  });
  expect(screen.getByText(EN_GB.diary.shopping)).toBeVisible();
});

it("shows a recoverable empty state for an unknown recipe without opening the log", () => {
  render(<RecipeDetails id="missing" />);
  expect(screen.getByText(EN_GB.extras.noMatches)).toBeVisible();
  expect(screen.queryByText(EN_GB.library.log)).toBeNull();
});
