import "react-native-gesture-handler/jestSetup";
import { act, renderHook, waitFor } from "@testing-library/react-native";
import { PreferencesProvider } from "@/context";
import { useContent, useLogEditor } from "@/hooks";
import { UnitService, ConfigService, databaseService } from "@/services";
jest.mock("@gorhom/bottom-sheet", () => ({}));
const options = {
  ...ConfigService.defaults.preferences,
  proteinMg: true,
  litres: true,
  kilojoules: true,
};
afterEach(() => jest.restoreAllMocks());
test("converts only the chosen nutrients and handles decimal litres", () => {
  expect(UnitService.display(options, "protein", 12.5)).toBe(12500);
  expect(UnitService.display(options, "fat", 12.5)).toBe(12.5);
  expect(UnitService.parse(options, "water", "1,125")).toBe(1125);
  expect(UnitService.parse(options, "water", "1.0001")).toBeUndefined();
  expect(UnitService.parse(options, "calories", "418.4")).toBe(100);
});
test("restores units for recipes and editors, keeping stored amounts in kcal and grams", async () => {
  jest.spyOn(databaseService, "queryOne").mockResolvedValue({ value: JSON.stringify(options) });
  const save = jest.fn();
  const editor = {
    kind: "lunch",
    named: true,
    defaults: { name: "Toast", value: 100, protein: 7, carbs: 17 },
  } as const;
  const { result } = renderHook(
    () => ({ form: useLogEditor({ editor, save, remove: jest.fn() }), copy: useContent() }),
    { wrapper: PreferencesProvider },
  );
  await waitFor(() => expect(result.current.copy.units.calories).toBe("kJ"));
  expect(result.current.copy.plan.meal(100, 7)).toBe("418.4 kJ · 7000 mg protein");
  act(() => result.current.form.reset(editor));
  expect(result.current.form.value).toBe("418.4");
  expect(result.current.form.grams).toMatchObject({ protein: "7000", carbs: "17" });
  act(() => result.current.form.setGrams({ protein: "7500", carbs: "17" }));
  await act(async () => result.current.form.saveEntry(jest.fn()));
  expect(save).toHaveBeenCalledWith(
    expect.objectContaining({ value: 100, protein: 7.5, carbs: 17 }),
    undefined,
  );
});
