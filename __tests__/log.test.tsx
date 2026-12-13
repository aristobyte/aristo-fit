import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";

import { LogScreen } from "../screens/LogScreen";
import { readLog, saveLogEntry } from "../components/DailyLog/logStorage";

jest.mock("expo-router", () => ({ useFocusEffect: jest.fn(), useRouter: jest.fn() }));
jest.mock("../components/DailyLog/logStorage", () => ({
  localDayKey: () => "2026-12-13",
  readLog: jest.fn(),
  saveLogEntry: jest.fn(),
}));

test("logs a meal and updates the daily food budget", async () => {
  jest.mocked(readLog).mockResolvedValue([
    { id: 1, kind: "budget", name: null, value: 500 },
    { id: 2, kind: "exercise", name: "Walk", value: 70 },
  ]);
  jest.mocked(saveLogEntry).mockResolvedValue({
    id: 3, kind: "breakfast", name: "Oats", value: 180,
  });

  render(<LogScreen />);
  expect(await screen.findByText("0 mL")).toBeVisible();

  fireEvent.press(screen.getByText("Add to breakfast"));
  fireEvent.press(screen.getByText("Save"));
  expect(screen.getByText("Enter a name.")).toBeVisible();
  expect(saveLogEntry).not.toHaveBeenCalled();

  fireEvent.changeText(screen.getByLabelText("Name"), "Oats");
  fireEvent.changeText(screen.getByLabelText("Calories (kcal)"), "180");
  fireEvent.press(screen.getByText("Save"));

  await waitFor(() => expect(screen.getByText("320")).toBeVisible());
  expect(screen.getByText("Oats")).toBeVisible();
  expect(saveLogEntry).toHaveBeenCalledWith(
    "2026-12-13",
    { kind: "breakfast", name: "Oats", value: 180 },
    undefined,
  );
});
