import "react-native-gesture-handler/jestSetup";
import { renderHook } from "@testing-library/react-native";
import { useExercises } from "@/hooks";
import { Illustrations } from "@/illustrations";
jest.mock("@gorhom/bottom-sheet", () => ({}));

test("each catalogue exercise has distinct start and finish geometry, independent of colour", () => {
  const { result } = renderHook(() => useExercises());
  const drawings = new Map<string, string>();
  for (const { id, group } of result.current) {
    for (const start of [true, false]) {
      const frame = id + (start ? " start" : " finish");
      const art = Illustrations.ExercisePose({ id, group, start });
      if (!art) throw new Error("Missing drawing for " + frame);
      const geometry = JSON.stringify(art, [
        "props",
        "children",
        "d",
        "cx",
        "cy",
        "r",
        "rx",
        "ry",
        "x",
        "y",
        "width",
        "height",
        "strokeWidth",
      ]);
      expect(geometry).not.toMatch(/NaN|undefined|Infinity/);
      const existing = drawings.get(geometry);
      if (existing) throw new Error(frame + " duplicates " + existing);
      drawings.set(geometry, frame);
    }
  }
  expect(drawings.size).toBe(result.current.length * 2);
});
