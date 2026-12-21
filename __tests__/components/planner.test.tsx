import { renderHook, act } from "@testing-library/react-native";
import { useLogEditor, useExercises } from "@/hooks";
import { PlanningService, ConfigService } from "@/services";
test("running uses pace and manual calories win", () => {
  const editor = {
    kind: "exercise",
    named: true,
    exerciseId: "run-0",
    defaults: { value: 0, name: "Run" },
  } as const;
  const save = jest.fn();
  const { result } = renderHook(() => useLogEditor({ editor, dayWeight: 80, save, remove: jest.fn() }));
  act(() => result.current.reset(editor));
  act(() => result.current.setSession((old) => ({ ...old, minutes: "30", distance: "4" })));
  expect(result.current.value).toBe("");
  expect(result.current.suggested).toBe("340");
  act(() => result.current.saveEntry(jest.fn()));
  expect(save.mock.calls[0][0].value).toBe(340);
  act(() => result.current.reset(editor));
  act(() => result.current.setValue("202"));
  act(() => result.current.saveEntry(jest.fn()));
  expect(save.mock.calls[1][0].value).toBe(202);
});

test("the editable suggestion changes with load and saves the manual override when present", () => {
  const editor = {
    kind: "exercise",
    named: true,
    exerciseId: "curl-0",
    defaults: { value: 0, name: "Biceps curl" },
  } as const;
  const save = jest.fn();
  const { result } = renderHook(() => useLogEditor({ editor, dayWeight: 101, save, remove: jest.fn() }));
  act(() => result.current.reset(editor));
  const baseline = result.current.suggested;
  act(() => result.current.setSession((old) => ({ ...old, load: "26" })));
  expect(Number(result.current.suggested)).toBeGreaterThan(Number(baseline));
  expect(result.current.value).toBe("");
  act(() => result.current.saveEntry(jest.fn()));
  expect(save.mock.calls[0][0].value).toBe(Number(result.current.suggested));
  act(() => result.current.reset(editor));
  act(() => result.current.setValue("42"));
  act(() => result.current.setSession((old) => ({ ...old, load: "50" })));
  act(() => result.current.saveEntry(jest.fn()));
  expect(save.mock.calls[1][0].value).toBe(42);
});

test("all scheduled IDs exist, sessions are spaced and the calendar restarts each month", () => {
  const library = renderHook(() => useExercises()).result.current;
  const ids = new Set(library.map((x) => x.id));
  expect(ids.size).toBe(library.length);
  expect(library.filter((x) => x.equipment === "machine").length).toBeGreaterThan(70);
  for (const plan of ConfigService.defaults.goals)
    for (let sessions = 0; sessions <= 7; sessions++) {
      const p = { plan, choices: { sessions: String(sessions) } };
      const days = Array.from({ length: 31 }, (_, i) => PlanningService.training(p, i + 1));
      for (let d = 0; d < 28; d += 7)
        expect(days.slice(d, d + 7).filter((x) => x.length)).toHaveLength(sessions);
      expect(days.flat().every((id) => ids.has(id))).toBe(true);
      for (const month of [1, 2, 3, 11]) {
        const next = new Date(2028, month + 1, 1, 12);
        expect(PlanningService.training(p, next.getDate())).toEqual(days[0]);
      }
    }
});
