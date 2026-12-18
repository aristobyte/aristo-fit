import { router, Slot } from "expo-router";
import { act, fireEvent, renderRouter, screen, waitFor } from "expo-router/testing-library";
import { Text } from "react-native";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";

import Layout from "../app/_layout";
import Home from "../app/index";
import Onboarding from "../app/onboarding";
import PlanScreen from "../app/user/plan";
import { useJourney } from "../context/JourneyContext";
import { readSelection, saveSelection } from "../data/profileStorage";
import { buildProfile, pages } from "../data/journey";

jest.mock("../data/profileStorage", () => ({ readSelection: jest.fn(), saveSelection: jest.fn() }));
jest.mock("../components", () => ({ Header: () => null }));
jest.mock("../components/AppProviders", () => ({
  AppProviders: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock("../components/ui", () => ({
  ...jest.requireActual("../components/ui/Primitives"),
  ...jest.requireActual("../components/ui/Button"),
}));

function Dashboard() {
  const { profile } = useJourney();
  return <Text>Dashboard {profile?.plan ?? "empty"}</Text>;
}

function start() {
  return renderRouter({
    _layout: Layout,
    index: Home,
    onboarding: () => (
      <SafeAreaInsetsContext.Provider value={{ top: 0, bottom: 0, left: 0, right: 0 }}>
        <Onboarding />
      </SafeAreaInsetsContext.Provider>
    ),
    "(tabs)/_layout": () => <Slot />,
    "user/_layout": () => <Slot />,
    "(tabs)/dashboard": Dashboard,
    "user/plan": PlanScreen,
    settings: () => null,
  });
}

const press = (label: string) => fireEvent.press(screen.getByText(label));

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(readSelection).mockResolvedValue(undefined);
  jest.mocked(saveSelection).mockResolvedValue(undefined);
});

test("first launch, dropdown, previous, finish and relaunch", async () => {
  const app = start();
  await screen.findByText("What’s your main goal?");
  press("Endurance");
  press("Next");
  press("Sex");
  press("Female");
  press("Previous");
  press("Next");
  expect(screen.getByText("Female")).toBeVisible();
  for (let i = 0; i < pages.length; i++) press("Next");
  press("Finish");
  await screen.findByText("Dashboard endurance");
  expect(saveSelection).toHaveBeenCalledWith(
    expect.objectContaining({ plan: "endurance", sex: "Female" }),
  );
  app.unmount();
  jest.mocked(readSelection).mockResolvedValue(jest.mocked(saveSelection).mock.calls[0][0]);
  start();
  await screen.findByText("Dashboard endurance");
  expect(screen.queryByText("Skip")).toBeNull();
});

test("skip persists and the empty plan opens the first step again", async () => {
  const app = start();
  fireEvent.press(await screen.findByText("Skip"));
  await screen.findByText("Dashboard empty");
  expect(saveSelection).toHaveBeenCalledWith(null);
  app.unmount();
  jest.mocked(readSelection).mockResolvedValue(null);
  start();
  await screen.findByText("Dashboard empty");
  act(() => {
    router.push("/user/plan");
  });
  fireEvent.press(await screen.findByText("Choose a plan"));
  await screen.findByText("What’s your main goal?");
});

test("skipping a restart keeps the existing selection, even after a failed save", async () => {
  const profile = buildProfile("muscleGain", {}, false);
  jest.mocked(readSelection).mockResolvedValue(profile);
  jest.mocked(saveSelection).mockRejectedValueOnce(new Error("storage"));
  start();
  await screen.findByText("Dashboard muscleGain");
  act(() => {
    router.push("/user/plan");
  });
  fireEvent.press(await screen.findByText("Restart questionnaire"));
  await screen.findByText("What’s your main goal?");
  press("Fat loss");
  press("Skip");
  await waitFor(() => expect(screen.getByText(/Couldn’t save/)).toBeVisible());
  press("Skip");
  await screen.findByText("Dashboard muscleGain");
  expect(saveSelection).toHaveBeenLastCalledWith(profile);
});

test("uses selected daily targets and discards them when tracking without targets", () => {
  const values = {
    calories: "2400",
    protein: "145",
    carbs: "265",
    fat: "85",
    fibre: "30",
    water: "2250",
  };
  const saved = buildProfile("maintenance", values, true);
  expect(saved.targets).toEqual({
    calories: 2400,
    protein: 145,
    carbs: 265,
    fat: 85,
    fibre: 30,
    water: 2250,
  });
  const noTargets = buildProfile("recomposition", values, false, saved);
  expect(noTargets.targets).toBeUndefined();
  expect(noTargets.choices).toEqual({});
});
