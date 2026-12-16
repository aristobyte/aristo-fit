import "react-native-gesture-handler/jestSetup";
import ExternalBottomSheet from "@gorhom/bottom-sheet";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import type { ReactElement } from "react";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";

import DiscoverScreen from "../app/(tabs)/discover";
import LogScreen from "../app/(tabs)/log";
import { readLog, readRecentFoods, removeLogEntry, saveLogEntry } from "../data/logStorage";

jest.mock("@gorhom/bottom-sheet", () => {
  const React = jest.requireActual<typeof import("react")>("react");
  const { Pressable, ScrollView, TextInput, View } =
    jest.requireActual<typeof import("react-native")>("react-native");

  const Sheet = React.forwardRef<{ forceClose: () => void }, {
    children: import("react").ReactNode;
    onClose: () => void;
    backdropComponent: (props: { onClose: () => void }) => import("react").ReactElement;
  }>(function MockSheet({ children, onClose, backdropComponent: Backdrop }, ref) {
    React.useImperativeHandle(ref, () => ({ forceClose: onClose }), [onClose]);
    return <View><Backdrop onClose={onClose} />{children}</View>;
  });

  return {
    __esModule: true,
    default: Sheet,
    BottomSheetScrollView: ScrollView,
    BottomSheetTextInput: TextInput,
    BottomSheetBackdrop: ({ accessibilityLabel, pressBehavior, onClose }: {
      accessibilityLabel: string; pressBehavior: string; onClose: () => void;
    }) => (
      <Pressable accessibilityLabel={accessibilityLabel}
        onPress={pressBehavior === "close" ? onClose : undefined} />
    ),
  };
});

jest.mock("expo-router", () => ({ useFocusEffect: jest.fn(), useRouter: jest.fn() }));
jest.mock("../data/logStorage", () => ({
  localDayKey: () => "2026-12-13",
  readLog: jest.fn(),
  readRecentFoods: jest.fn(),
  saveLogEntry: jest.fn(),
  removeLogEntry: jest.fn(),
}));

function renderLog(element: ReactElement = <LogScreen />) {
  return render(
    <SafeAreaInsetsContext.Provider value={{ top: 0, bottom: 0, left: 0, right: 0 }}>
      {element}
    </SafeAreaInsetsContext.Provider>,
  );
}

test("logs a meal and updates the daily food budget", async () => {
  jest.mocked(readLog).mockResolvedValue([
    { id: 1, kind: "budget", name: null, value: 500 },
    { id: 2, kind: "exercise", name: "Walk", value: 70 },
  ]);
  jest.mocked(saveLogEntry).mockResolvedValue({
    id: 3, kind: "breakfast", name: "Oats", value: 180,
  });

  renderLog();
  expect(await screen.findByText("0 mL")).toBeVisible();

  fireEvent.press(screen.getByText("Add to breakfast"));
  fireEvent.press(screen.getByText("Save"));
  expect(screen.getByText("Enter a name.")).toBeVisible();
  expect(saveLogEntry).not.toHaveBeenCalled();

  fireEvent.changeText(screen.getByLabelText("Name"), "Oats");
  fireEvent.changeText(screen.getByLabelText("Calories (kcal)"), "180");
  fireEvent.press(screen.getByText("Save"));

  await waitFor(() => expect(screen.getByText("320")).toBeVisible());
  await waitFor(() => expect(screen.queryByLabelText("Close sheet")).toBeNull());
  expect(screen.getByText("Oats")).toBeVisible();
  expect(saveLogEntry).toHaveBeenCalledWith(
    "2026-12-13",
    { kind: "breakfast", name: "Oats", value: 180 },
    undefined,
  );
});

test("opens the editor with the previous food’s name and calories from Discover", async () => {
  jest.mocked(readLog).mockResolvedValue([]);
  jest.mocked(readRecentFoods).mockResolvedValue([{ kind: "breakfast", name: "Oats", value: 180 }]);

  renderLog(<DiscoverScreen />);
  fireEvent.press(await screen.findByText("Add again"));

  expect(screen.getByRole("header", { name: "Breakfast" })).toBeVisible();
  expect(screen.getByLabelText("Name")).toHaveDisplayValue("Oats");
  expect(screen.getByLabelText("Calories (kcal)")).toHaveDisplayValue("180");
});

test("keeps editor values when leaving confirmation and starts fresh after closing", async () => {
  jest.mocked(readLog).mockResolvedValue([{ id: 8, kind: "breakfast", name: "Oats", value: 180 }]);
  renderLog();

  fireEvent.press(await screen.findByText("Oats"));
  fireEvent.press(screen.getByText("Remove entry"));
  expect(screen.getByRole("header", { name: "Remove entry?" })).toBeVisible();
  fireEvent.press(screen.getByText("Keep entry"));
  expect(screen.getByLabelText("Name")).toHaveDisplayValue("Oats");
  fireEvent.press(screen.getByLabelText("Close sheet"));
  await waitFor(() => expect(screen.queryByLabelText("Close sheet")).toBeNull());
  expect(removeLogEntry).not.toHaveBeenCalled();

  fireEvent.press(screen.getByText("Add to lunch"));
  expect(screen.getByRole("header", { name: "Lunch" })).toBeVisible();
  expect(screen.getByLabelText("Name")).toHaveDisplayValue("");
  expect(screen.queryByText("Remove entry")).toBeNull();
});

test("removes the entry when the confirmation screen is accepted", async () => {
  jest.mocked(readLog).mockResolvedValue([{ id: 8, kind: "breakfast", name: "Oats", value: 180 }]);
  jest.mocked(removeLogEntry).mockResolvedValue(undefined);
  renderLog();
  fireEvent.press(await screen.findByText("Oats"));
  fireEvent.press(screen.getByText("Remove entry"));
  fireEvent.press(screen.getByRole("button", { name: "Remove" }));
  await waitFor(() => expect(removeLogEntry).toHaveBeenCalledWith("2026-12-13", 8));
  await waitFor(() => expect(screen.queryByText("Oats")).toBeNull());
});

test("delegates swipe and backdrop dismissal to the sheet library", async () => {
  jest.mocked(readLog).mockResolvedValue([]);
  renderLog();
  fireEvent.press(await screen.findByText("Add to breakfast"));
  const sheet = screen.UNSAFE_getByType(ExternalBottomSheet);
  expect(sheet.props.enablePanDownToClose).toBe(true);
  expect(sheet.props.snapPoints).toEqual(["52%", "92%"]);
  fireEvent.press(screen.getByLabelText("Dismiss sheet backdrop", { includeHiddenElements: true }));
  expect(screen.queryByLabelText("Close sheet")).toBeNull();
});
