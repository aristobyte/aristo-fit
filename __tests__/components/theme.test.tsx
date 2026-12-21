import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { ThemePicker, CustomText } from "@/components";
import { ThemeProvider } from "@/context";
import { useTheme } from "@/hooks";
import { databaseService, Queries, ThemeService } from "@/services";

const read = jest.spyOn(databaseService, "queryOne");
const save = jest
  .spyOn(databaseService, "execute")
  .mockResolvedValue({ changes: 1, lastInsertRowId: 1 });

const Preview = () => {
  const { ready } = useTheme();
  return ready ? (
    <>
      <ThemePicker />
      <CustomText>Preview</CustomText>
    </>
  ) : null;
};

function mount() {
  return render(
    <ThemeProvider>
      <Preview />
    </ThemeProvider>,
  );
}

test("changes mounted styles, persists the selection and restores it on launch", async () => {
  read.mockResolvedValueOnce(null);
  const view = mount();
  expect(await screen.findByText("Preview")).toHaveStyle({ color: ThemeService.palettes.dark.text });
  fireEvent.press(screen.getByRole("radio", { name: "Light" }));
  await waitFor(() => expect(screen.getByRole("radio", { name: "Light", checked: true })).toBeEnabled());
  expect(screen.getByText("Preview")).toHaveStyle({ color: ThemeService.palettes.light.text });
  expect(save).toHaveBeenCalledWith(Queries.theme.save, "light");
  view.unmount();
  read.mockResolvedValueOnce({ value: "light" });
  mount();
  expect(await screen.findByText("Preview")).toHaveStyle({ color: ThemeService.palettes.light.text });
});

test("rolls back a failed theme change", async () => {
  read.mockResolvedValueOnce({ value: "light" });
  save.mockRejectedValueOnce(new Error("SQLite unavailable"));
  mount();
  fireEvent.press(await screen.findByRole("radio", { name: "Dark" }));
  expect(await screen.findByRole("alert")).toBeVisible();
  expect(screen.getByRole("radio", { name: "Light", checked: true })).toBeEnabled();
});
