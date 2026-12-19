import "react-native-gesture-handler/jestSetup";
import { render, screen, fireEvent, waitFor } from "@testing-library/react-native";
import { Pressable, Text } from "react-native";
import { PreferencesProvider, usePreferences } from "@/context";
import { databaseService, Queries } from "@/services";

jest.mock("@gorhom/bottom-sheet", () => ({}));

const Preview = () => {
  const { options, toggle, saving, error, update } = usePreferences();
  return (
    <>
      <Pressable disabled={saving} onPress={() => toggle("favourites", "meal1")}>
        <Text>Favourite</Text>
      </Pressable>
      <Pressable disabled={saving} onPress={() => void update({ litres: true })}>
        <Text>Water</Text>
      </Pressable>
      <Text>{JSON.stringify(options.favourites)}</Text>
      <Text>{options.litres ? "L" : "mL"}</Text>
      {error && <Text accessibilityRole="alert">Failed</Text>}
    </>
  );
};
afterEach(() => {
  jest.restoreAllMocks();
});
it("restores local favourites, saves preferences and keeps the previous state on failure", async () => {
  jest
    .spyOn(databaseService, "queryOne")
    .mockResolvedValue({ value: JSON.stringify({ favourites: ["meal1"] }) });
  const execute = jest
    .spyOn(databaseService, "execute")
    .mockResolvedValue({ changes: 1, lastInsertRowId: 1 });
  render(
    <PreferencesProvider>
      <Preview />
    </PreferencesProvider>,
  );
  expect(await screen.findByText('["meal1"]')).toBeVisible();
  fireEvent.press(screen.getByText("Water"));
  expect(await screen.findByText("L")).toBeVisible();
  expect(execute).toHaveBeenCalledWith(Queries.options.save, expect.stringContaining('"litres":true'));
  execute.mockRejectedValueOnce(new Error("storage"));
  fireEvent.press(screen.getByText("Favourite"));
  expect(await screen.findByRole("alert")).toBeVisible();
  expect(screen.getByText('["meal1"]')).toBeVisible();
  fireEvent.press(screen.getByText("Favourite"));
  await waitFor(() => expect(screen.getByText("[]")).toBeVisible());
});
