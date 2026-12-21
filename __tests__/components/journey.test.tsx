import { EN_GB } from "@/content";
import { router, Slot } from "expo-router";
import { act, fireEvent, renderRouter, screen, waitFor } from "expo-router/testing-library";
import { Text, View } from "react-native";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";

import Home, { RootLayout as Layout, PlanScreen } from "@/app";
import { OnboardingScreen as Onboarding, UserScreen, EditProfile } from "@/screens";

import { PreferencesProvider, UserDataProvider, useJourney } from "@/context";
import { databaseService, ProfileService, JourneyService, ConfigService } from "@/services";

jest.mock("@/services", () => ({
  ...jest.requireActual("@/services"),
  ProfileService: {
    readProfileName: jest.fn(),
    saveProfileName: jest.fn(),
    readSelection: jest.fn(),
    saveSelection: jest.fn(),
  },
}));
jest.mock("@/components", () => ({
  ...jest.requireActual("@/components"),
  Header: () => null,
  AppProviders: ({ children }: { children: React.ReactNode }) => children,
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
        <UserDataProvider>
          <Onboarding />
        </UserDataProvider>
      </SafeAreaInsetsContext.Provider>
    ),
    "(tabs)/_layout": () => <Slot />,
    "user/_layout": () => (
      <SafeAreaInsetsContext.Provider value={{ top: 0, bottom: 0, left: 0, right: 0 }}>
        <PreferencesProvider>
          <UserDataProvider>
            <Slot />
          </UserDataProvider>
        </PreferencesProvider>
      </SafeAreaInsetsContext.Provider>
    ),
    "user/index": UserScreen,
    "user/edit": EditProfile,
    "(tabs)/dashboard": Dashboard,
    "user/plan": PlanScreen,
    "recipe/[id]": () => null,
    settings: () => null,
  });
}

const press = (label: string) => fireEvent.press(screen.getByText(label));

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(ProfileService.readProfileName).mockResolvedValue("Alex");
  jest.mocked(ProfileService.readSelection).mockResolvedValue(undefined);
  jest.mocked(ProfileService.saveSelection).mockResolvedValue(undefined);
});

test("first launch, dropdown, previous, finish and relaunch", async () => {
  const app = start();
  await screen.findByText("Display name");
  fireEvent.changeText(screen.getByLabelText("Display name"), "Alexandra");
  press("Sex");
  press("Female");
  press("Next");
  press("Previous");
  expect(screen.getByText("Female")).toBeVisible();
  for (let i = 0; i < ConfigService.defaults.pages.length; i++) press("Next");
  press("Endurance");
  press("Next");
  press("Finish");
  await screen.findByText("Dashboard endurance");
  expect(ProfileService.saveProfileName).toHaveBeenCalledWith("Alexandra");
  expect(ProfileService.saveSelection).toHaveBeenCalledWith(
    expect.objectContaining({ plan: "endurance", sex: "female" }),
  );
  app.unmount();
  jest
    .mocked(ProfileService.readSelection)
    .mockResolvedValue(jest.mocked(ProfileService.saveSelection).mock.calls[0][0]);
  start();
  await screen.findByText("Dashboard endurance");
  expect(screen.queryByText("Skip")).toBeNull();
});

test("skip persists and the empty plan opens the first step again", async () => {
  const app = start();
  fireEvent.press(await screen.findByText("Skip"));
  await screen.findByText("Dashboard empty");
  expect(ProfileService.saveSelection).toHaveBeenCalledWith(null);
  app.unmount();
  jest.mocked(ProfileService.readSelection).mockResolvedValue(null);
  start();
  await screen.findByText("Dashboard empty");
  act(() => {
    router.push("/user/plan");
  });
  fireEvent.press(await screen.findByText("Choose a plan"));
  await screen.findByText("What’s your main goal?");
});

test("skipping a restart keeps the existing selection, even after a failed save", async () => {
  const profile = JourneyService.buildProfile("muscleGain", {}, false);
  jest.mocked(ProfileService.readSelection).mockResolvedValue(profile);
  jest.mocked(ProfileService.saveSelection).mockRejectedValueOnce(new Error("storage"));
  start();
  await screen.findByText("Dashboard muscleGain");
  act(() => {
    router.push("/user/plan");
  });
  fireEvent.press(await screen.findByText("Change plan"));
  await screen.findByText("What’s your main goal?");
  press("Fat loss");
  press("Skip");
  await waitFor(() => expect(screen.getByText(/Couldn’t save/)).toBeVisible());
  press("Skip");
  await screen.findByText("Dashboard muscleGain");
  expect(ProfileService.saveSelection).toHaveBeenLastCalledWith(profile);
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
  const saved = JourneyService.buildProfile("maintenance", values, true);
  expect(saved.targets).toEqual({
    calories: 2400,
    protein: 145,
    carbs: 265,
    fat: 85,
    fibre: 30,
    water: 2250,
  });
  const noTargets = JourneyService.buildProfile("recomposition", values, false, saved);
  expect(noTargets.targets).toBeUndefined();
  expect(noTargets.choices).toEqual({});
});

test("the unplanned profile has no raw text nodes and the whole identity opens the editor", async () => {
  jest.mocked(ProfileService.readSelection).mockResolvedValue(null);
  start();
  await screen.findByText("Dashboard empty");
  jest.spyOn(databaseService, "queryOne").mockResolvedValue(null);
  jest.spyOn(databaseService, "execute").mockResolvedValue({ changes: 1, lastInsertRowId: 0 });
  jest.spyOn(databaseService, "readAll").mockResolvedValue([]);
  await act(async () => {
    router.push("/user");
  });
  await screen.findByText("Alex");
  expect(screen.getByText("My measurements")).toBeVisible();
  for (const node of screen.UNSAFE_getAllByType(View)) {
    expect(node.children.some((child: unknown) => typeof child === "string")).toBe(false);
  }
  press("Alex");
  const input = await screen.findByLabelText("Display name");
  fireEvent.changeText(input, "Sam");
  await act(async () => {
    press("Save profile");
  });
  await waitFor(() => expect(ProfileService.saveProfileName).toHaveBeenCalledWith("Sam"));
  await screen.findByText("Sam");
});
test("switches plan in one step and retains measurements and plan-specific targets", async () => {
  const initial = JourneyService.buildProfile(
    "maintenance",
    { age: "26", weight: "101", sex: "male" },
    false,
  );
  const targets = ConfigService.defaults.legacyTargets;
  jest
    .mocked(ProfileService.readSelection)
    .mockResolvedValue({ ...initial, targetsByPlan: { endurance: targets } });
  start();
  await screen.findByText("Dashboard maintenance");
  act(() => router.push("/user/plan"));
  fireEvent.press(await screen.findByText("Change plan"));
  await screen.findByText("What’s your main goal?");
  expect(screen.queryByText("Display name")).toBeNull();
  expect(screen.getAllByRole("radio")).toHaveLength(5);
  press("Endurance");
  press("Finish");
  await screen.findByText("Dashboard endurance");
  expect(ProfileService.saveSelection).toHaveBeenCalledWith(
    expect.objectContaining({ plan: "endurance", weight: 101, age: 26, sex: "male", targets }),
  );
});

afterEach(() => {
  jest.restoreAllMocks();
});

test("editing an existing plan blocks incomplete targets and retains the draft after a save failure", async () => {
  jest
    .mocked(ProfileService.readSelection)
    .mockResolvedValue(JourneyService.buildProfile("maintenance", { weight: "76" }, false));
  jest.spyOn(databaseService, "queryOne").mockResolvedValue(null);
  jest.spyOn(databaseService, "readAll").mockResolvedValue([]);
  start();
  await screen.findByText("Dashboard maintenance");
  await act(async () => {
    router.push("/user/edit");
  });
  await screen.findByLabelText(EN_GB.profile.displayName);
  press(EN_GB.onboarding.setTargets);
  expect(screen.getByText(EN_GB.onboarding.missing)).toBeVisible();
  expect(screen.getByText(EN_GB.profile.save)).toBeDisabled();
  press(EN_GB.planner.auto);
  jest.mocked(ProfileService.saveSelection).mockRejectedValueOnce(new Error("disk full"));
  press(EN_GB.profile.save);
  expect(await screen.findByText(EN_GB.profile.saveError)).toBeVisible();
  expect(screen.getByRole("radio", { name: EN_GB.planner.auto, checked: true })).toBeVisible();
  press(EN_GB.profile.save);
  await waitFor(() => expect(ProfileService.saveSelection).toHaveBeenCalledTimes(2));
  expect(ProfileService.saveSelection).toHaveBeenLastCalledWith(
    expect.objectContaining({ plan: "maintenance", weight: 76, modes: { maintenance: "auto" } }),
  );
});
