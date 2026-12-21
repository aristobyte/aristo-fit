import { Keyboard, Platform, ScrollView } from "react-native";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { renderScreen } from "../setup/renderScreen";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { BottomTabBar, Header, ScreenBody } from "@/components";
import { EN_GB } from "@/content";

let mockPath = "/dashboard";
const mockRouter = { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: jest.fn() };
jest.mock("expo-router", () => ({ usePathname: () => mockPath, useRouter: () => mockRouter }));
beforeEach(() => jest.resetAllMocks());

test.each(["dashboard", "discover", "workout", "log", "add"])(
  "%s has a translated title and profile and settings shortcuts",
  (name) => {
    mockPath = "/" + name;
    renderScreen(<Header />);
    expect(screen.getByRole("header")).toHaveTextContent(EN_GB.router[name]);
    fireEvent.press(screen.getByLabelText(EN_GB.navigation.settings));
    fireEvent.press(screen.getByLabelText(EN_GB.navigation.profile));
    expect(mockRouter.push.mock.calls).toEqual([["/settings"], ["/user"]]);
  },
);
test.each([
  ["/recipe/meal1", EN_GB.library.back, "/discover"],
  ["/user/my-workout", EN_GB.navigation.back, "/dashboard"],
])("deep link %s returns to the appropriate tab without a back stack", (path, label, route) => {
  mockPath = path;
  mockRouter.canGoBack.mockReturnValue(false);
  renderScreen(<Header />);
  fireEvent.press(screen.getByLabelText(label));
  expect(mockRouter.replace).toHaveBeenCalledWith(route);
  expect(mockRouter.back).not.toHaveBeenCalled();
});
test("a recipe opened from another screen preserves the navigation stack", () => {
  mockPath = "/recipe/meal1";
  mockRouter.canGoBack.mockReturnValue(true);
  renderScreen(<Header />);
  fireEvent.press(screen.getByText(EN_GB.library.back));
  expect(mockRouter.back).toHaveBeenCalledTimes(1);
  expect(mockRouter.replace).not.toHaveBeenCalled();
});
test("tab presses emit an event and respect selection and navigation cancellation", () => {
  const emit = jest.fn().mockReturnValue({ defaultPrevented: false });
  const navigate = jest.fn();
  const props = {
    state: {
      index: 0,
      routes: [
        { key: "one", name: "dashboard" },
        { key: "two", name: "workout" },
      ],
    },
    navigation: { emit, navigate },
    descriptors: { one: { options: {} }, two: { options: { tabBarAccessibilityLabel: "Training" } } },
  } as unknown as BottomTabBarProps;
  renderScreen(<BottomTabBar {...props} />);
  fireEvent.press(screen.getByRole("tab", { selected: true }));
  const next = screen.getByRole("tab", { name: "Training" });
  emit.mockReturnValueOnce({ defaultPrevented: true });
  fireEvent.press(next);
  expect(navigate).not.toHaveBeenCalled();
  fireEvent.press(next);
  expect(emit).toHaveBeenLastCalledWith({ type: "tabPress", target: "two", canPreventDefault: true });
  expect(navigate).toHaveBeenCalledTimes(1);
  expect(navigate).toHaveBeenCalledWith("workout");
});

test("the tab bar owns the bottom inset exactly once and hides for Android input", () => {
  const platform = Platform.OS;
  const props = {
    state: { index: 0, routes: [{ key: "one", name: "dashboard" }] },
    descriptors: { one: { options: {} } },
    navigation: {},
  } as unknown as BottomTabBarProps;
  const listeners = jest.spyOn(Keyboard, "addListener");
  try {
    Platform.OS = "android";
    const view = (tabbed: boolean) => (
      <SafeAreaInsetsContext.Provider value={{ top: 24, bottom: 34, left: 0, right: 0 }}>
        <ScreenBody tabbed={tabbed}>{null}</ScreenBody>
        {tabbed && <BottomTabBar {...props} />}
      </SafeAreaInsetsContext.Provider>
    );
    const tree = render(view(true));
    const padding = () => screen.UNSAFE_getByType(ScrollView).props.contentContainerStyle.at(-1).paddingBottom;
    const base = padding();
    const event = (name: string) => {
      const listener = listeners.mock.calls.find(([key]) => key === name)![1];
      act(() => listener({} as never));
    };
    event("keyboardDidShow");
    expect(screen.queryByRole("tab")).toBeNull();
    event("keyboardDidHide");
    expect(screen.getByRole("tab")).toBeEnabled();
    tree.rerender(view(false));
    expect(padding()).toBe(base + 34);
  } finally {
    Platform.OS = platform;
    listeners.mockRestore();
  }
});
