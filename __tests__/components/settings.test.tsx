import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Alert, Linking } from "react-native";
import { SettingsPanel, NotFoundPanel, TypeFilter } from "@/components";
import { PreferencesProvider, UserDataProvider } from "@/context";
import { EN_GB } from "@/content";
import { databaseService, ExportService, ProfileService } from "@/services";

const mockReplace = jest.fn();
jest.mock("expo-router", () => ({ useRouter: () => ({ replace: mockReplace }) }));
afterEach(() => jest.restoreAllMocks());

async function settings() {
  jest.spyOn(ProfileService, "readProfileName").mockResolvedValue("Alex");
  jest
    .spyOn(databaseService, "queryOne")
    .mockResolvedValue({ value: JSON.stringify({ locale: "en-gb", favourites: ["meal1"] }) });
  const execute = jest
    .spyOn(databaseService, "execute")
    .mockResolvedValue({ changes: 1, lastInsertRowId: 1 });
  render(
    <UserDataProvider>
      <PreferencesProvider>
        <SettingsPanel />
      </PreferencesProvider>
    </UserDataProvider>,
  );
  await waitFor(() => expect(screen.getByLabelText(EN_GB.extras.export)).toBeEnabled());
  return execute;
}

test("export waits for confirmation, reports failure and allows a retry", async () => {
  const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
  const share = jest
    .spyOn(ExportService, "exportData")
    .mockRejectedValueOnce(new Error("failed"))
    .mockResolvedValue(undefined);
  await settings();
  const button = screen.getByLabelText(EN_GB.extras.export);
  fireEvent.press(button);
  const actions = alert.mock.calls[0][2]!;
  expect(actions[0].style).toBe("cancel");
  expect(share).not.toHaveBeenCalled();
  await act(async () => {
    actions[1].onPress?.();
  });
  expect(alert).toHaveBeenLastCalledWith(EN_GB.extras.exportError);
  expect(button).toBeEnabled();
  fireEvent.press(button);
  await act(async () => {
    alert.mock.calls[2][2]![1].onPress?.();
  });
  expect(share).toHaveBeenCalledTimes(2);
  expect(alert).toHaveBeenCalledTimes(3);
});

test("changing an energy unit and compact mode keeps existing recipe IDs and locale", async () => {
  const execute = await settings();
  const unit = EN_GB.nutrition.energy + " · " + EN_GB.units.kilojoules;
  fireEvent.press(screen.getByLabelText(unit));
  await waitFor(() => expect(screen.getByRole("button", { name: unit, selected: true })).toBeEnabled());
  expect(screen.queryByLabelText(EN_GB.extras.hideWeight)).toBeNull();
  expect(screen.queryByLabelText(EN_GB.extras.hideActivity)).toBeNull();
  fireEvent(screen.getByLabelText(EN_GB.extras.compact), "valueChange", true);
  await waitFor(() => expect(execute).toHaveBeenCalledTimes(2));
  expect(JSON.parse(String(execute.mock.calls[1][1]))).toMatchObject({
    locale: "en-gb",
    kilojoules: true,
    compact: true,
    favourites: ["meal1"],
  });
});
test("the missing route provides a working way back to the dashboard", () => {
  render(<NotFoundPanel />);
  fireEvent.press(screen.getByText(EN_GB.notFound.goHome));
  expect(mockReplace).toHaveBeenCalledWith("/dashboard");
});
test("disabled filters preserve selection and enabled filters return the stable key", () => {
  const change = jest.fn();
  const view = (disabled: boolean) => (
    <TypeFilter<"all" | "legs">
      disabled={disabled}
      onChange={change}
      value="all"
      options={{ all: "All", legs: "Lower body" }}
    />
  );
  const { rerender } = render(view(true));
  expect(screen.getByRole("button", { name: "All", selected: true })).toBeDisabled();
  fireEvent.press(screen.getByText("Lower body"));
  expect(change).not.toHaveBeenCalled();
  rerender(view(false));
  fireEvent.press(screen.getByText("Lower body"));
  expect(change).toHaveBeenCalledWith("legs");
});

test("privacy, terms and support use the public company pages and preserve a failed link", async () => {
  const open = jest.spyOn(Linking, "openURL").mockResolvedValue(true);
  const alert = jest.spyOn(Alert, "alert").mockImplementation(() => {});
  await settings();
  fireEvent.press(screen.getByLabelText(EN_GB.extras.policy));
  fireEvent.press(screen.getByLabelText(EN_GB.extras.terms));
  open.mockRejectedValueOnce(new Error("No browser"));
  fireEvent.press(screen.getByLabelText(EN_GB.extras.supportSite));
  expect(open.mock.calls).toEqual([
    ["https://aristobyte.com/compliance/privacy-policy"],
    ["https://aristobyte.com/compliance/terms-and-conditions"],
    ["https://aristobyte.com/contact"],
  ]);
  await waitFor(() => expect(alert).toHaveBeenCalledWith(
    EN_GB.extras.openWebsite, "https://aristobyte.com/contact",
  ));
});
