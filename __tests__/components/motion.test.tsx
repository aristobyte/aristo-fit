import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { Text } from "react-native";
import { Button, Reveal, CustomPressable } from "@/components";
import { Icons, Disclosure } from "@/icons";
import { withTiming } from "react-native-reanimated";
import { Path, Circle, Rect } from "react-native-svg";
import { useReducedMotion } from "@/context";
jest.mock("react-native-reanimated", () => {
  const reanimated = jest.requireActual("react-native-reanimated");
  return { ...reanimated, __esModule: true, withTiming: jest.fn(reanimated.withTiming) };
});
jest.mock("@/context", () => ({
  ...jest.requireActual("@/context"),
  useReducedMotion: jest.fn(() => false),
}));
beforeEach(() => {
  jest.useFakeTimers();
  jest.mocked(useReducedMotion).mockReturnValue(false);
  jest.mocked(withTiming).mockClear();
});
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
test.each(Object.entries(Icons))("%s uses one timeline and keeps every stroke intact", (_, Icon) => {
  const view = (selected: boolean) => (
    <CustomPressable accessibilityState={{ selected }}>
      <Icon />
    </CustomPressable>
  );
  const geometry = () =>
    [
      ...screen.UNSAFE_queryAllByType(Path),
      ...screen.UNSAFE_queryAllByType(Rect),
      ...screen.UNSAFE_queryAllByType(Circle),
    ].map(({ props }) => {
      expect(props.strokeDashoffset).toBeUndefined();
      expect(props.strokeDasharray).toBeUndefined();
      return props.d ?? [props.x, props.y, props.r, props.width, props.height];
    });
  const { rerender } = render(view(true));
  const resting = geometry();
  expect(resting.length).toBeGreaterThan(0);
  rerender(view(false));
  expect(withTiming).not.toHaveBeenCalled();
  rerender(view(true));
  expect(withTiming).toHaveBeenCalledTimes(1);
  const duration = jest.mocked(withTiming).mock.calls[0][1]?.duration ?? 0;
  expect(duration).toBeGreaterThanOrEqual(400);
  expect(duration).toBeLessThanOrEqual(600);
  act(() => jest.advanceTimersByTime(duration / 2));
  expect(geometry()).toEqual(resting);
  act(() => jest.advanceTimersByTime(duration));
  rerender(view(true));
  expect(geometry()).toEqual(resting);
  expect(withTiming).toHaveBeenCalledTimes(1);
});

test("repeated presses coalesce until the animation settles", () => {
  render(
    <CustomPressable onPress={jest.fn()}>
      <Icons.Dashboard />
    </CustomPressable>,
  );
  const press = () => fireEvent.press(screen.getByRole("button"));
  press();
  act(() => jest.advanceTimersByTime(80));
  press();
  expect(withTiming).toHaveBeenCalledTimes(1);
  act(() => jest.advanceTimersByTime(900));
  press();
  expect(withTiming).toHaveBeenCalledTimes(2);
});

test("reduced motion cancels a pulse without replaying on re-enable", () => {
  const view = () => <Button icon="Heart">Save</Button>;
  const { rerender } = render(view());
  fireEvent.press(screen.getByRole("button"));
  expect(withTiming).toHaveBeenCalledTimes(1);
  jest.mocked(useReducedMotion).mockReturnValue(true);
  rerender(view());
  fireEvent.press(screen.getByRole("button"));
  jest.mocked(useReducedMotion).mockReturnValue(false);
  rerender(view());
  expect(withTiming).toHaveBeenCalledTimes(1);
});

test("waiting for a save defers the new selection until the icon is visible", () => {
  const view = (selected: boolean, busy = false) => (
    <Button icon="Check" selected={selected} busy={busy}>
      Save
    </Button>
  );
  const { rerender } = render(view(false));
  rerender(view(true, true));
  expect(withTiming).not.toHaveBeenCalled();
  rerender(view(true));
  expect(withTiming).toHaveBeenCalledTimes(1);
});

test.each(["arrow", "calendar", "plus"] as const)("%s reverses without an extra activation", (variant) => {
  const view = (expanded: boolean) => (
    <CustomPressable accessibilityState={{ expanded }}>
      <Disclosure variant={variant} reduced={false} expanded={expanded} />
    </CustomPressable>
  );
  const { rerender } = render(view(false));
  expect(withTiming).not.toHaveBeenCalled();
  rerender(view(true));
  act(() => jest.advanceTimersByTime(100));
  rerender(view(false));
  expect(jest.mocked(withTiming).mock.calls.map(([value]) => value)).toEqual([1, 0]);
});
