import { renderScreen } from "../setup/renderScreen";
import { AccessibilityInfo, LayoutAnimation } from "react-native";
import { act, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react-native";
import { MotionProvider, useMotion, useReducedMotion } from "@/context";
import { HelpArticlesScreen } from "@/screens";
import { EN_GB } from "@/content";
import { Spinner } from "@/components";

afterEach(() => jest.restoreAllMocks());

test("system motion preferences update live and the listener is removed on unmount", async () => {
  const remove = jest.fn();
  const motion: {
    addEventListener(
      event: "reduceMotionChanged",
      handler: (value: boolean) => void,
    ): { remove: () => void };
  } = AccessibilityInfo;
  const listener = jest.spyOn(motion, "addEventListener").mockReturnValue({ remove });
  jest.spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(false);
  const animate = jest.spyOn(LayoutAnimation, "configureNext").mockImplementation(() => {});
  const { result, unmount } = renderHook(() => ({ reduced: useReducedMotion(), animate: useMotion() }), {
    wrapper: MotionProvider,
  });
  await waitFor(() => expect(result.current.reduced).toBe(false));
  result.current.animate();
  expect(animate).toHaveBeenCalledTimes(1);
  const [, change] = listener.mock.calls.find(([event]) => event === "reduceMotionChanged")!;
  act(() => {
    change(true);
  });
  expect(result.current.reduced).toBe(true);
  result.current.animate();
  expect(animate).toHaveBeenCalledTimes(1);
  unmount();
  expect(remove).toHaveBeenCalled();
});

test("spinners expose a busy progress bar with the active task label", () => {
  const view = render(<Spinner />);
  expect(screen.getByRole("progressbar", { busy: true, name: EN_GB.common.loading })).toBeVisible();
  view.rerender(<Spinner label="Loading recipes" />);
  expect(screen.getByRole("progressbar", { busy: true, name: "Loading recipes" })).toBeVisible();
});

test.each([true, false])(
  "help disclosures announce the active article and collapse the previous one (FAQ %s)",
  (faq) => {
    const [first, second] = faq ? EN_GB.extras.questions : EN_GB.extras.articles;
    renderScreen(<HelpArticlesScreen faq={faq} />);
    fireEvent.press(screen.getByLabelText(first[0]));
    expect(screen.getByText(first[1])).toBeVisible();
    fireEvent.press(screen.getByLabelText(second[0]));
    expect(screen.queryByText(first[1])).toBeNull();
    expect(screen.getByRole("button", { name: second[0], expanded: true })).toBeVisible();
    fireEvent.press(screen.getByLabelText(second[0]));
    expect(screen.queryByText(second[1])).toBeNull();
  },
);
