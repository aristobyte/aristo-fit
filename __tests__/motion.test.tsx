import "react-native-gesture-handler/jestSetup";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { Animated, Text } from "react-native";
import { Reveal, CustomPressable } from "@/components";
import { Icons } from "@/icons";
jest.mock("@gorhom/bottom-sheet", () => ({}));
jest.mock("@/context", () => ({ ...jest.requireActual("@/context"), useReducedMotion: () => false }));
beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});
test("keeps instructions mounted through a collapse and tolerates a quick reversal", () => {
  const view = (open: boolean) => (
    <Reveal open={open}>
      <Text>Instructions</Text>
    </Reveal>
  );
  const { rerender } = render(view(false));
  rerender(view(true));
  const inner = screen.getByText("Instructions").parent!;
  fireEvent(inner, "layout", { nativeEvent: { layout: { height: 240 } } });
  act(() => jest.advanceTimersByTime(350));
  rerender(view(false));
  act(() => jest.advanceTimersByTime(70));
  expect(screen.getByText("Instructions", { includeHiddenElements: true })).toBeTruthy();
  rerender(view(true));
  act(() => jest.advanceTimersByTime(350));
  expect(screen.getByText("Instructions")).toBeTruthy();
  rerender(view(false));
  act(() => jest.advanceTimersByTime(350));
  expect(screen.queryByText("Instructions", { includeHiddenElements: true })).toBeNull();
});
test("a selected icon draws once and does not replay on unrelated renders", () => {
  const timing = jest.spyOn(Animated, "timing");
  const view = (selected: boolean) => (
    <CustomPressable accessibilityState={{ selected }}>
      <Icons.Heart />
    </CustomPressable>
  );
  const { rerender } = render(view(false));
  timing.mockClear();
  rerender(view(true));
  act(() => jest.advanceTimersByTime(600));
  rerender(view(true));
  expect(timing).toHaveBeenCalledTimes(1);
});
