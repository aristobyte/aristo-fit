import { renderScreen } from "../setup/renderScreen";
import Swipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import ExternalBottomSheet from "@gorhom/bottom-sheet";
import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import type { ReactElement } from "react";

import { JourneyProvider, PreferencesProvider } from "@/context";
import { AddScreen, WorkoutScreen, DashboardScreen, DiscoverScreen, LogScreen } from "@/screens";
import {
  databaseService,
  Constants,
  ThemeService,
  Utils,
  ConfigService,
  RecipeService,
  LogService,
  ProfileService,
} from "@/services";
import { DailyLog, RecipeDetails, RecipeBrowser, WorkoutBrowser } from "@/components";

import { EN_GB } from "@/content";

jest.mock("react-native-gesture-handler/ReanimatedSwipeable", () => {
  const { View } = jest.requireActual<typeof import("react-native")>("react-native");
  return function Swipeable({
    children,
    renderLeftActions,
    onSwipeableClose,
  }: {
    children: ReactElement;
    renderLeftActions: (
      progress: unknown,
      translation: unknown,
      actions: { close: () => void },
    ) => ReactElement;
    onSwipeableClose: () => void;
  }) {
    return (
      <View>
        {renderLeftActions(null, null, { close: onSwipeableClose })}
        {children}
      </View>
    );
  };
});

const mockNavigate = jest.fn();
const mockPush = jest.fn();
jest.mock("expo-router", () => ({
  useFocusEffect: jest.fn(),
  useRouter: () => ({ push: mockPush, navigate: mockNavigate }),
}));
jest.mock("@/services", () => ({
  ...jest.requireActual("@/services"),
  LogService: {
    readLog: jest.fn(),
    readRecentFoods: jest.fn(),
    saveLog: jest.fn(),
    removeLog: jest.fn(),
  },
}));

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(Utils, "localDayKey").mockReturnValue("2026-12-13");
});
afterEach(() => {
  jest.restoreAllMocks();
});

const recipes = ConfigService.defaults.recipes.map((item) => RecipeService.localize(item, EN_GB));

function renderLog(element: ReactElement = <LogScreen />) {
  return renderScreen(element);
}

test("weight logging becomes a secondary edit action after a weigh-in", async () => {
  const colors = ThemeService.palettes[Constants.DEFAULT_THEME];
  jest.mocked(LogService.readLog).mockResolvedValue([]);
  jest.mocked(LogService.saveLog).mockResolvedValue({ id: 1, kind: "weight", name: null, value: 85 });
  renderLog();
  const button = await screen.findByRole("button", { name: "Log weight" });
  expect(button).toHaveStyle({ backgroundColor: colors.accent });
  fireEvent.press(button);
  fireEvent.changeText(screen.getByDisplayValue(""), "85");
  fireEvent.press(screen.getByRole("button", { name: "Save" }));
  expect(await screen.findByRole("button", { name: "Edit weight" })).toHaveStyle({
    backgroundColor: colors.selected,
  });
});

test("logs a meal and updates the daily food budget", async () => {
  jest.mocked(LogService.readLog).mockResolvedValue([
    { id: 1, kind: "budget", name: null, value: 500 },
    { id: 2, kind: "exercise", name: "Walk", value: 70 },
  ]);
  jest.mocked(LogService.saveLog).mockResolvedValue({
    id: 3,
    kind: "breakfast",
    name: "Oats",
    value: 180,
  });

  renderLog();
  expect(await screen.findByText("0 mL")).toBeVisible();

  const breakfast = screen.getByRole("button", { name: "Add to breakfast" });
  expect(breakfast).toHaveTextContent(/^Add$/);
  fireEvent.press(breakfast);
  expect(screen.queryByLabelText("Name")).toBeNull();
  fireEvent.press(screen.getByText(EN_GB.picker.manual));
  fireEvent.press(screen.getByText("Save"));
  expect(screen.getByText("Enter a name.")).toBeVisible();
  expect(LogService.saveLog).not.toHaveBeenCalled();

  fireEvent.changeText(screen.getByLabelText("Name"), "Oats");
  fireEvent.changeText(screen.getByLabelText("Calories (kcal)"), "180");
  fireEvent.press(screen.getByText("Save"));

  await waitFor(() => expect(screen.getByText("320")).toBeVisible());
  await waitFor(() => expect(screen.queryByLabelText("Close sheet")).toBeNull());
  expect(screen.getByText("Oats")).toBeVisible();
  expect(LogService.saveLog).toHaveBeenCalledWith(
    "2026-12-13",
    { kind: "breakfast", name: "Oats", value: 180 },
    undefined,
  );
});

test("opens the editor with the previous food’s name and calories from Discover", async () => {
  jest.mocked(LogService.readLog).mockResolvedValue([]);
  jest
    .mocked(LogService.readRecentFoods)
    .mockResolvedValue([{ kind: "breakfast", name: "Oats", value: 180 }]);

  renderLog(<DiscoverScreen />);
  fireEvent.press(await screen.findByRole("button", { name: "Add Oats again" }));

  expect(screen.getByRole("header", { name: "Breakfast" })).toBeVisible();
  expect(screen.getByLabelText("Name")).toHaveDisplayValue("Oats");
  expect(screen.getByLabelText("Calories (kcal)")).toHaveDisplayValue("180");
});

test("keeps editor values when leaving confirmation and starts fresh after closing", async () => {
  jest
    .mocked(LogService.readLog)
    .mockResolvedValue([{ id: 8, kind: "breakfast", name: "Oats", value: 180 }]);
  renderLog();

  fireEvent.press(await screen.findByText("Oats"));
  expect(screen.UNSAFE_getByType(ExternalBottomSheet).props.index).toBe(Constants.SHEET_MAX_INDEX);
  fireEvent.press(screen.getByText("Remove entry"));
  expect(screen.getByRole("header", { name: "Remove entry?" })).toBeVisible();
  fireEvent.press(screen.getByText("Keep entry"));
  expect(screen.getByLabelText("Name")).toHaveDisplayValue("Oats");
  fireEvent.press(screen.getByLabelText("Close sheet"));
  await waitFor(() => expect(screen.queryByLabelText("Close sheet")).toBeNull());
  expect(LogService.removeLog).not.toHaveBeenCalled();

  fireEvent.press(screen.getByRole("button", { name: "Add to lunch" }));
  expect(screen.getByRole("header", { name: "Lunch" })).toBeVisible();
  fireEvent.press(screen.getByText(EN_GB.picker.manual));
  expect(screen.getByLabelText("Name")).toHaveDisplayValue("");
  expect(screen.queryByText("Remove entry")).toBeNull();
});

test("reveals removal from the left, cancels safely and removes only the chosen entry", async () => {
  jest.mocked(LogService.readLog).mockResolvedValue([
    { id: 8, kind: "breakfast", name: "Oats", value: 180 },
    { id: 9, kind: "breakfast", name: "Milk", value: 60 },
  ]);
  jest.mocked(LogService.removeLog).mockResolvedValue(undefined);
  renderLog();
  await screen.findByText("Milk");
  expect(screen.queryByRole("button", { name: "Remove Milk" })).toBeNull();
  const reveal = () => fireEvent(screen.UNSAFE_getAllByType(Swipeable)[1], "swipeableOpen");
  reveal();
  fireEvent.press(screen.getByRole("button", { name: "Remove Milk" }));
  expect(screen.UNSAFE_getByType(ExternalBottomSheet).props.index).toBe(0);
  fireEvent.press(screen.getByText("Keep entry"));
  expect(screen.queryByLabelText("Close sheet")).toBeNull();
  expect(LogService.removeLog).not.toHaveBeenCalled();
  reveal();
  fireEvent.press(screen.getByRole("button", { name: "Remove Milk" }));
  fireEvent.press(screen.getByRole("button", { name: "Remove" }));
  await waitFor(() => expect(screen.queryByText("Milk")).toBeNull());
  expect(LogService.removeLog).toHaveBeenCalledWith("2026-12-13", 9);
  expect(screen.getByText("Oats")).toBeVisible();
});

test("removes the entry when the confirmation screen is accepted", async () => {
  jest
    .mocked(LogService.readLog)
    .mockResolvedValue([{ id: 8, kind: "breakfast", name: "Oats", value: 180 }]);
  jest.mocked(LogService.removeLog).mockResolvedValue(undefined);
  renderLog();
  fireEvent.press(await screen.findByText("Oats"));
  fireEvent.press(screen.getByText("Remove entry"));
  fireEvent.press(screen.getByRole("button", { name: "Remove" }));
  await waitFor(() => expect(LogService.removeLog).toHaveBeenCalledWith("2026-12-13", 8));
  await waitFor(() => expect(screen.queryByText("Oats")).toBeNull());
});

test("delegates swipe and backdrop dismissal to the sheet library", async () => {
  jest.mocked(LogService.readLog).mockResolvedValue([]);
  renderLog();
  fireEvent.press(await screen.findByRole("button", { name: "Add to breakfast" }));
  const sheet = screen.UNSAFE_getByType(ExternalBottomSheet);
  expect(sheet.props.index).toBe(sheet.props.snapPoints.length - 1);
  expect(sheet.props.enablePanDownToClose).toBe(true);
  expect(sheet.props.snapPoints).toEqual(["52%", "92%"]);
  fireEvent.press(screen.getByLabelText("Dismiss sheet backdrop", { includeHiddenElements: true }));
  expect(screen.queryByLabelText("Close sheet")).toBeNull();
});

test("searches across categories and logs the recipe nutrients", async () => {
  jest.mocked(LogService.readLog).mockResolvedValue([]);
  jest.mocked(LogService.readRecentFoods).mockResolvedValue([]);
  const meal = recipes.find((item) => item.name.startsWith("Teriyaki"))!;
  const entry = { ...meal.defaults, kind: meal.kind };
  jest.mocked(LogService.saveLog).mockResolvedValue({ ...entry, id: 21 });
  const browser = renderLog(<DiscoverScreen />);
  fireEvent.changeText(await screen.findByLabelText("Search recipes"), "salmon");
  fireEvent.press(screen.getByLabelText(meal.name));
  expect(mockPush).toHaveBeenCalledWith({ pathname: "/recipe/[id]", params: { id: meal.id } });
  browser.unmount();
  renderLog(
    <DailyLog>
      <RecipeDetails id={meal.id} />
    </DailyLog>,
  );
  expect(await screen.findByText("How to cook")).toBeVisible();
  fireEvent.press(screen.getByText("Salmon fillet"));
  expect(screen.getByRole("checkbox", { checked: true })).toBeVisible();
  fireEvent.press(screen.getByText("Log this meal"));
  expect(screen.getByLabelText("Protein (g)")).toHaveDisplayValue(String(entry.protein));
  fireEvent.press(screen.getByText("Save"));
  await waitFor(() => expect(LogService.saveLog).toHaveBeenCalledWith("2026-12-13", entry, undefined));
  await waitFor(() => expect(screen.queryByLabelText("Close sheet")).toBeNull());
});

test("rings count food only and flag older calorie-only entries", async () => {
  jest.mocked(LogService.readLog).mockResolvedValue([
    { kind: "breakfast", id: 1, name: "Eggs", value: 143, protein: 12.6 },
    { kind: "lunch", id: 2, name: "Toast", value: 100 },
    { kind: "exercise", id: 3, name: "Gym", value: 300 },
    { kind: "water", id: 4, name: null, value: 400 },
  ]);
  renderLog(<DashboardScreen />);
  expect(await screen.findByLabelText(/Energy, 243/)).toBeVisible();
  expect(screen.getByLabelText(/Protein, 12.6/)).toBeVisible();
  expect(screen.getByLabelText(/Water, 400/)).toBeVisible();
  expect(screen.getByText(/Partial totals/)).toBeVisible();
});

test.each([
  ["Breakfast", "breakfast", "Fruit toast"],
  [EN_GB.training.createWorkout, "exercise", "Easy gym session"],
])("creates %s and logs without dismissing or saving twice", async (label, kind, name) => {
  const { training } = EN_GB;
  let stored = "{}";
  jest.mocked(LogService.readLog).mockResolvedValue([]);
  jest.spyOn(databaseService, "queryOne").mockImplementation(async () => ({ value: stored }));
  jest.spyOn(databaseService, "execute").mockImplementation(async (_, value) => {
    stored = String(value);
    return { changes: 1, lastInsertRowId: 1 };
  });
  jest.mocked(LogService.saveLog).mockImplementation(async (_, entry) => ({ ...entry, id: 1 }));
  const show = () =>
    renderLog(
      <PreferencesProvider>
        <AddScreen />
      </PreferencesProvider>,
    );
  const first = show();
  fireEvent.press(await screen.findByLabelText(label));
  fireEvent.changeText(screen.getByLabelText("Name"), name);
  fireEvent.changeText(
    screen.getByLabelText(kind === "exercise" ? "Calories burned (kcal)" : "Calories (kcal)"),
    "180",
  );
  fireEvent.changeText(screen.getByLabelText(training.notes), "Make it mine");
  if (kind === "exercise") {
    fireEvent.press(screen.getByText(training.groups.core));
    fireEvent.press(screen.getByText(training.equipment.bar));
    fireEvent.press(screen.getByText(training.select));
    fireEvent.changeText(screen.getByLabelText(training.search), "bird dog");
    fireEvent.press(screen.getByLabelText("Bird dog"));
    expect(screen.getByLabelText(training.notes)).toHaveDisplayValue("Make it mine\nBird dog");
  }
  fireEvent.press(screen.getByText(training.save));
  await screen.findByText(training.stored);
  if (kind === "exercise")
    expect(JSON.parse(stored).templates[0]).toMatchObject({ group: "core", equipment: "bar" });
  expect(LogService.saveLog).not.toHaveBeenCalled();
  fireEvent.press(screen.getByText(training.log));
  expect(await screen.findByText(training.logged)).toBeDisabled();
  expect(screen.getByLabelText("Close sheet")).toBeVisible();
  expect(LogService.saveLog).toHaveBeenCalledWith(
    "2026-12-13",
    {
      name,
      value: 180,
      kind,
      ...(kind === "exercise" ? { session: JSON.parse(stored).templates[0].session } : {}),
    },
    undefined,
  );
  if (kind === "exercise")
    expect(JSON.parse(JSON.parse(stored).templates[0].session)).toMatchObject({
      mode: "lift",
      estimated: false,
      sets: "3",
      reps: "10",
    });
  expect(databaseService.execute).toHaveBeenCalledTimes(1);
  first.unmount();
  show();
  expect(await screen.findByText(name)).toBeVisible();
  expect(screen.getByText(/Make it mine/)).toBeVisible();
});
test("finds a workout, saves it and opens the prefilled exercise editor", async () => {
  jest.mocked(LogService.readLog).mockResolvedValue([]);
  jest.spyOn(databaseService, "queryOne").mockResolvedValue(null);
  jest.spyOn(databaseService, "execute").mockResolvedValue({ changes: 1, lastInsertRowId: 1 });
  renderLog(
    <PreferencesProvider>
      <WorkoutScreen />
    </PreferencesProvider>,
  );
  fireEvent.changeText(await screen.findByLabelText(EN_GB.training.search), "bird dog");
  fireEvent.press(screen.getByLabelText("Bird dog"));
  fireEvent.press(screen.getByText(EN_GB.training.saveWorkout));
  expect(await screen.findByText(EN_GB.training.unsave)).toBeVisible();
  fireEvent.press(screen.getByText(EN_GB.training.logWorkout));
  expect(screen.getByLabelText("Name")).toHaveDisplayValue("Bird dog");
});

test("fills a missing day from Log without changing today's log and blocks future days", async () => {
  jest.mocked(Utils.localDayKey).mockRestore();
  jest.spyOn(Utils, "today").mockReturnValue({ date: new Date(2026, 11, 16, 14), key: "2026-12-16" });
  jest
    .mocked(LogService.readLog)
    .mockImplementation(async (key) =>
      key === "2026-12-16"
        ? [{ id: 1, kind: "water", name: null, value: 400 }]
        : [{ id: 2, kind: "budget", name: null, value: 2100 }],
    );
  jest.mocked(LogService.saveLog).mockImplementation(async (_, entry) => ({ ...entry, id: 3 }));
  renderLog();
  const { diary, log } = EN_GB;
  expect(await screen.findByText("400 mL")).toBeVisible();
  expect(screen.getByLabelText("17 Dec 2026, Upcoming")).toBeDisabled();
  fireEvent.press(screen.getByLabelText("15 Dec 2026, No entries"));
  expect(await screen.findByText(diary.emptyDay)).toBeVisible();
  const logWater = await screen.findByLabelText(log.waterAction);
  await waitFor(() => expect(logWater).toBeEnabled());
  await act(async () => {
    fireEvent.press(logWater);
  });
  const addWater = await screen.findByRole("button", { name: EN_GB.training.addWater(250) });
  await act(async () => {
    fireEvent.press(addWater);
  });
  expect(screen.getByLabelText(log.editor.water)).toHaveDisplayValue("250");
  const save = await screen.findByRole("button", { name: "Save" });
  await waitFor(() => expect(save).toBeEnabled());
  await act(async () => {
    fireEvent.press(save);
  });
  await waitFor(() => {
    expect(LogService.saveLog).toHaveBeenCalledWith(
      "2026-12-15",
      { kind: "water", value: 250, name: null },
      undefined,
    );
    expect(screen.queryByLabelText("Close sheet")).toBeNull();
  });
  expect(screen.getByLabelText("15 Dec 2026, Logged")).toBeVisible();
  fireEvent.press(screen.getByText("Today"));
  expect(await screen.findByText("400 mL")).toBeVisible();
  expect(LogService.readLog).toHaveBeenLastCalledWith("2026-12-16");
  fireEvent.press(screen.getByText("16 Dec 2026"));
  fireEvent.press(screen.getByLabelText(diary.previousMonth));
  fireEvent.press(screen.getByLabelText("30 Nov 2026, No entries"));
  await screen.findByText(diary.emptyDay);
  expect(LogService.readLog).toHaveBeenLastCalledWith("2026-11-30");
});
test("filters the gym by equipment, clears an empty search and logs a machine exercise", async () => {
  jest.mocked(LogService.readLog).mockResolvedValue([]);
  renderLog(<WorkoutScreen />);
  const { training: t, diary } = EN_GB;
  fireEvent.press(await screen.findByText(t.gym));
  fireEvent.press(screen.getByText(t.equipment.bar));
  expect(screen.getByLabelText("Barbell Romanian deadlift")).toBeVisible();
  fireEvent.changeText(screen.getByLabelText(t.search), "nothing exists");
  expect(screen.getByText(diary.search)).toBeVisible();
  fireEvent.press(screen.getByText(diary.reset));
  fireEvent.press(screen.getByText(t.equipment.machine));
  fireEvent.press(screen.getByLabelText("Seated leg press"));
  fireEvent.press(screen.getByText(t.logWorkout));
  expect(screen.getByLabelText("Name")).toHaveDisplayValue("Seated leg press");
});

test("filters fixed pull-up bars separately from barbells and logs a hanging abs exercise", async () => {
  jest.mocked(LogService.readLog).mockResolvedValue([]);
  jest.mocked(LogService.saveLog).mockImplementation(async (_, entry) => ({ ...entry, id: 1 }));
  renderLog(<WorkoutScreen />);
  const { training: t, planner } = EN_GB;
  fireEvent.press(await screen.findByText(t.gym));
  fireEvent.press(screen.getByText(t.equipment.pullUpBar));
  expect(screen.getByLabelText("Dead hang")).toBeVisible();
  expect(screen.queryByLabelText("Barbell Romanian deadlift")).toBeNull();
  fireEvent.changeText(screen.getByLabelText(t.search), "Hanging straight-leg raise");
  fireEvent.press(screen.getByLabelText("Hanging straight-leg raise"));
  fireEvent.press(screen.getByText(t.logWorkout));
  expect(screen.getByLabelText("Name")).toHaveDisplayValue("Hanging straight-leg raise");
  expect(screen.getByLabelText(planner.fields.reps)).toBeVisible();
  expect(screen.queryByLabelText(planner.fields.load)).toBeNull();
  fireEvent.changeText(screen.getByLabelText("Calories burned (kcal)"), "20");
  fireEvent.press(screen.getByText("Save"));
  await waitFor(() => expect(LogService.saveLog).toHaveBeenCalledWith(
    "2026-12-13",
    expect.objectContaining({
      kind: "exercise",
      name: "Hanging straight-leg raise",
      value: 20,
      session: expect.stringContaining('"exerciseId":"pullBarCoreRaise-1"'),
    }),
    undefined,
  ));
});
test.each([
  ["Add to lunch", EN_GB.picker.browseMeals, "/discover", "lunch"],
  ["Add to morning snacks", EN_GB.extras.favourites, "/settings/saved", "morningSnack"],
  ["Add exercise", EN_GB.picker.browseExercises, "/workout", "legs"],
  ["Add exercise", EN_GB.training.saved, "/settings/workouts", "legs"],
])("opens %s and routes %s with a type", async (trigger, action, pathname, type) => {
  jest.mocked(LogService.readLog).mockResolvedValue([]);
  renderLog();
  fireEvent.press(await screen.findByLabelText(trigger));
  expect(screen.queryByLabelText("Name")).toBeNull();
  if (type === "legs") fireEvent.press(screen.getByText(EN_GB.training.groups.legs));
  fireEvent.press(screen.getByText(action));
  expect(screen.queryByLabelText("Close sheet")).toBeNull();
  expect(mockNavigate).toHaveBeenCalledWith({ pathname, params: { type, request: expect.any(String) } });
});
test("prefills a saved meal directly from the chooser and keeps its nutrient values", async () => {
  jest.mocked(LogService.readLog).mockResolvedValue([]);
  jest.spyOn(databaseService, "queryOne").mockResolvedValue({
    value: JSON.stringify({
      templates: [
        { key: "custom", kind: "lunch", name: "Rye toast", notes: "", value: 222, protein: 7 },
      ],
    }),
  });
  renderLog(
    <PreferencesProvider>
      <LogScreen />
    </PreferencesProvider>,
  );
  fireEvent.press(await screen.findByLabelText("Add to lunch"));
  fireEvent.press(await screen.findByLabelText("Rye toast"));
  expect(screen.getByLabelText("Protein (g)")).toHaveDisplayValue("7");
  expect(screen.getByLabelText("Name")).toHaveDisplayValue("Rye toast");
});
test("saved meals and workouts filter personal items alongside the built-in collection", async () => {
  jest.mocked(LogService.readLog).mockResolvedValue([]);
  const lunch = recipes.find((r) => r.kind === "lunch")!;
  jest.spyOn(databaseService, "queryOne").mockResolvedValue({
    value: JSON.stringify({
      favourites: [lunch.id],
      workouts: ["squat-0"],
      templates: [
        { key: "a", kind: "breakfast", name: "My eggs", notes: "", value: 200 },
        {
          key: "b",
          kind: "exercise",
          group: "core",
          equipment: "bar",
          name: "My circuit",
          notes: "",
          value: 100,
        },
      ],
    }),
  });
  const first = renderLog(
    <PreferencesProvider>
      <DailyLog>
        <RecipeBrowser savedOnly initialType="lunch" />
      </DailyLog>
    </PreferencesProvider>,
  );
  await screen.findByLabelText(lunch.name);
  expect(screen.queryByText("My eggs")).toBeNull();
  fireEvent.press(screen.getByText("Breakfast"));
  expect(screen.getByText("My eggs")).toBeVisible();
  expect(screen.queryByLabelText(lunch.name)).toBeNull();
  first.unmount();
  renderLog(
    <PreferencesProvider>
      <DailyLog>
        <WorkoutBrowser savedOnly initialType="legs" />
      </DailyLog>
    </PreferencesProvider>,
  );
  await screen.findByLabelText("Squat");
  expect(screen.queryByText("My circuit")).toBeNull();
  fireEvent.press(screen.getByText("Core"));
  expect(screen.getByText("My circuit")).toBeVisible();
  expect(screen.queryByLabelText("Squat")).toBeNull();
});

test("logs coffee with milk, updates energy and lets a serving be edited", async () => {
  jest.mocked(LogService.readLog).mockResolvedValue([{ id: 1, kind: "budget", name: null, value: 500 }]);
  const coffee = { kind: "coffee", name: "coffee", value: 78, session: JSON.stringify({ ml: 250, milkPercent: 50 }) } as const;
  jest.mocked(LogService.saveLog).mockResolvedValue({ ...coffee, id: 2 });
  renderLog();
  const coffeeButton = await screen.findByRole("button", { name: EN_GB.coffee.add });
  expect(coffeeButton).toHaveTextContent(/^Log$/);
  fireEvent.press(coffeeButton);
  expect(screen.queryByText("50%")).toBeNull();
  fireEvent.press(screen.getByText("250 mL"));
  fireEvent.press(screen.getByRole("checkbox", { name: EN_GB.coffee.milk }));
  fireEvent.press(screen.getByText("50%"));
  expect(screen.getByText("Estimated energy 78 kcal")).toBeVisible();
  fireEvent.press(screen.getByText("Save"));
  await waitFor(() => expect(LogService.saveLog).toHaveBeenCalledWith("2026-12-13", coffee, undefined));
  expect(await screen.findByText("422")).toBeVisible();
  await waitFor(() => expect(screen.queryByLabelText("Close sheet")).toBeNull());
  fireEvent.press(screen.getByLabelText("Edit coffee · 250 mL · With milk 50%"));
  expect(screen.getByRole("checkbox", { name: EN_GB.coffee.milk })).toBeChecked();
  expect(screen.getByText("Estimated energy 78 kcal")).toBeVisible();
  fireEvent.press(screen.getByRole("checkbox", { name: EN_GB.coffee.milk }));
  expect(screen.queryByText("50%")).toBeNull();
  expect(screen.getByText("Estimated energy 3 kcal")).toBeVisible();
});

test("collapses overflow coffee icons into a count and exposes each serving for editing", async () => {
  jest.mocked(LogService.readLog).mockResolvedValue(
    Array.from({ length: 6 }, (_, index) => ({
      id: index + 1,
      kind: "coffee",
      name: "coffee",
      value: 2,
      session: JSON.stringify({ ml: 200, milkPercent: 0 }),
    })),
  );
  renderLog();
  const count = await screen.findByRole("button", { name: "Servings 6" });
  expect(screen.getByText("× 6")).toBeVisible();
  expect(screen.queryAllByLabelText("Edit coffee · 200 mL")).toHaveLength(0);
  fireEvent.press(count);
  expect(screen.getAllByLabelText("Edit coffee · 200 mL")).toHaveLength(6);
  fireEvent.press(screen.getAllByLabelText("Edit coffee · 200 mL")[0]);
  expect(screen.getByText("Estimated energy 2 kcal")).toBeVisible();
});

test("coffee removal can be cancelled and targets the selected serving", async () => {
  jest.mocked(LogService.readLog).mockResolvedValue(
    [200, 250].map((ml, index) => ({
      id: index + 1,
      kind: "coffee",
      name: "coffee",
      value: 2,
      session: JSON.stringify({ ml, milkPercent: 0 }),
    })),
  );
  jest.mocked(LogService.removeLog).mockResolvedValue(undefined);
  renderLog();
  fireEvent.press(await screen.findByRole("button", { name: "Servings 2" }));
  const label = EN_GB.log.removeNamedEntry(EN_GB.log.kinds.coffee + " · " + EN_GB.log.water(250) + " · " + EN_GB.coffee.black);
  fireEvent.press(screen.getByLabelText(label));
  fireEvent.press(screen.getByText("Keep entry"));
  expect(LogService.removeLog).not.toHaveBeenCalled();
  fireEvent.press(screen.getByLabelText(label));
  fireEvent.press(screen.getByRole("button", { name: "Remove" }));
  await waitFor(() => expect(LogService.removeLog).toHaveBeenCalledWith("2026-12-13", 2));
  expect(await screen.findByLabelText("Edit coffee · 200 mL")).toBeVisible();
});

test("dashboard keeps nutrition and both suggestion sections visible when no plan is selected", async () => {
  jest.spyOn(ProfileService, "readSelection").mockResolvedValue(null);
  jest.mocked(LogService.readLog).mockResolvedValue([]);
  renderLog(
    <JourneyProvider>
      <DashboardScreen />
    </JourneyProvider>,
  );

  const { nutrition, planner, log } = EN_GB;
  expect(await screen.findByRole("header", { name: nutrition.title })).toBeVisible();
  expect(screen.getByRole("header", { name: planner.today })).toBeVisible();
  expect(screen.getByRole("header", { name: planner.meals })).toBeVisible();
  expect(screen.getAllByText(planner.pick)).toHaveLength(2);
  expect(screen.queryByRole("header", { name: log.sections.measurements })).toBeNull();
  expect(screen.queryByRole("header", { name: log.sections.activity })).toBeNull();
});
