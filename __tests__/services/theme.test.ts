import { ConfigService, ThemeService, Utils } from "@/services";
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
