import { ConfigService, UnitService } from "@/services";
const options = {
  ...ConfigService.defaults.preferences,
  proteinMg: true,
  litres: true,
  kilojoules: true,
};
test("converts only the chosen nutrients and handles decimal litres", () => {
  expect(UnitService.display(options, "protein", 12.5)).toBe(12500);
  expect(UnitService.display(options, "fat", 12.5)).toBe(12.5);
  expect(UnitService.parse(options, "water", "1,125")).toBe(1125);
  expect(UnitService.parse(options, "water", "1.0001")).toBeUndefined();
  expect(UnitService.parse(options, "calories", "418.4")).toBe(100);
});

test.each(["protein", "carbs", "fat", "fibre"] as const)(
  "round-trips decimal %s when milligrams are enabled",
  (key) => {
    const selected = { ...ConfigService.defaults.preferences, [key + "Mg"]: true };
    const displayed = UnitService.display(selected, key, 15.675);
    expect(displayed).toBe(15675);
    expect(UnitService.parse(selected, key, String(displayed))).toBeCloseTo(15.675, 6);
    expect(UnitService.factor(selected, "water")).toBe(1);
  },
);

test.each(["", "  ", "-1", "1e4", "NaN", "0.1.1", "1,1,1", "9007199254740992"])(
  "rejects malformed or unsafe gram value %j",
  (value) => {
    expect(UnitService.parse(options, "fat", value)).toBeUndefined();
  },
);
test("preserves fractional kcal through a kJ round trip and rejects fractional whole-unit input", () => {
  expect(UnitService.parse(options, "calories", " 523,523 ")).toBeCloseTo(125.125);
  expect(UnitService.parse(ConfigService.defaults.preferences, "water", "123.4")).toBeUndefined();
  expect(UnitService.parse(ConfigService.defaults.preferences, "calories", "12.5")).toBeUndefined();
});
