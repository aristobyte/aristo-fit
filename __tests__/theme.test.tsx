import "react-native-gesture-handler/jestSetup";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { ThemePicker, CustomText } from "@/components";
import { ThemeProvider } from "@/context";
import { useTheme } from "@/hooks";
import { ConfigService, databaseService, Queries, ThemeService, Utils } from "@/services";

jest.mock("@gorhom/bottom-sheet", () => ({}));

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

test("colour utilities interpolate and clamp RGB channels", () => {
  expect(Utils.lighten("#000000", 0.5)).toBe("#808080");
  expect(Utils.darken("#ffffff", 0.5)).toBe("#808080");
  expect(Utils.darken("#abcdef", 1.3)).toBe("#000000");
  expect(Utils.lighten("#abcdef", -1)).toBe("#abcdef");
  expect(() => Utils.lighten("invalid", 0.2)).toThrow(TypeError);
});

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const channel = parseInt(hex.slice(i, i + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

test.each(["dark", "light"] as const)("%s palette maintains readable text contrast", (mode) => {
  const colors = ThemeService.palettes[mode];
  for (const [fg, bg] of [
    ["accent", "selected"],
    ["accent", "onAccent"],
    ["crimson", "dangerSurface"],
  ] as const) {
    const a = luminance(colors[fg]);
    const b = luminance(colors[bg]);
    expect((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toBeGreaterThanOrEqual(4.5);
  }
  for (const key of [
    "text",
    "secondaryText",
    "mutedText",
    "accent",
    "flame",
    "tangerine",
    "gold",
    "mint",
    "sky",
    "crimson",
  ] as const) {
    for (const bg of ["surface", "background"] as const) {
      const a = luminance(colors[key]),
        b = luminance(colors[bg]);
      const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      if (ratio < 4.5) throw Error(`${key} on ${bg}: ${ratio}`);
    }
  }
});

test.each(["dark", "light"] as const)("%s log actions have distinct and readable colours", (mode) => {
  const colors = ThemeService.palettes[mode];
  const entries = Object.values(ConfigService.defaults.entryStyles);
  const tones = entries.map(({ tone }) => colors[tone]);
  expect(new Set(tones).size).toBe(entries.length);
  for (const tint of tones) {
    const a = luminance(tint);
    for (const background of [colors.onAccent, colors.surface, Utils.mix(colors.surface, tint, 0.11)]) {
      const b = luminance(background);
      expect((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toBeGreaterThanOrEqual(4.5);
    }
  }
});
