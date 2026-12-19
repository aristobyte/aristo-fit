import "react-native-gesture-handler/jestSetup";
import { JourneyProvider, useAchievements, AchievementProvider } from "@/context";
import { act, renderHook, waitFor, fireEvent, render, screen } from "@testing-library/react-native";
import { BadgeCelebration, AchievementsSection } from "@/components";
import { ProfileService, databaseService, ConfigService } from "@/services";
import { EN_GB } from "@/content";
jest.mock("expo-router", () => ({ useFocusEffect: jest.requireActual("react").useEffect }));
jest.mock("@gorhom/bottom-sheet", () => ({}));
afterEach(() => {
  jest.restoreAllMocks();
});
it("shows badge details and filters earned and in-progress milestones", async () => {
  jest.spyOn(databaseService, "readAll").mockResolvedValue([
    {
      id: 1,
      day: "2026-03-08",
      kind: "breakfast",
      name: "Eggs",
      value: 150,
      protein: null,
      carbs: null,
      fibre: null,
      fat: null,
    },
  ]);
  const total = ConfigService.defaults.badges.flatMap((item) => item.goals).length;
  const { extras } = EN_GB;
  render(<AchievementsSection preview />);
  expect(await screen.findByText(extras.count(2, total))).toBeVisible();
  fireEvent.press(screen.getByText(extras.seeAll));
  fireEvent.press(screen.getAllByText(extras.earned)[0]);
  fireEvent.press(screen.getByText(extras.badgesCopy.breakfast.name));
  expect(screen.getByText(extras.badgesCopy.breakfast.detail)).toBeVisible();
  fireEvent.press(screen.getByText(extras.close));
  expect(screen.queryByText(extras.badgesCopy.breakfast.detail)).toBeNull();
});
it("queues simultaneous achievements once and keeps them after the entry is removed and the app reopens", async () => {
  let saved: string | undefined;
  jest
    .spyOn(databaseService, "queryOne")
    .mockImplementation(async () => (saved ? { value: saved } : null));
  jest.spyOn(databaseService, "execute").mockImplementation(async (_, value) => {
    saved = String(value);
    return { changes: 1, lastInsertRowId: 0 };
  });
  const history = jest.spyOn(databaseService, "readAll").mockResolvedValue([]);
  const mount = () => renderHook(() => useAchievements(), { wrapper: AchievementProvider });
  const first = mount();
  await waitFor(() => expect(saved).toBe("[]"));
  history.mockResolvedValue([
    {
      id: 1,
      day: "2026-03-08",
      kind: "breakfast",
      name: "Eggs",
      value: 150,
      protein: null,
      carbs: null,
      fibre: null,
      fat: null,
    },
  ]);
  act(() => {
    first.result.current.block(true);
    first.result.current.refresh();
  });
  await waitFor(() => expect(first.result.current.pending).toEqual(["days0", "breakfast0"]));
  expect(first.result.current.loggedDays.has("2026-03-08")).toBe(true);
  expect(first.result.current.blocked).toBe(true);
  act(() => {
    first.result.current.block(false);
    first.result.current.acknowledge();
  });
  expect(first.result.current.pending).toEqual(["breakfast0"]);
  act(() => first.result.current.acknowledge());
  first.unmount();
  history.mockResolvedValue([]);
  const next = mount();
  await waitFor(() => expect(next.result.current.earned).toEqual(["days0", "breakfast0"]));
  expect(next.result.current.loggedDays.size).toBe(0);
  expect(next.result.current.pending).toEqual([]);
  expect(databaseService.execute).toHaveBeenCalledTimes(2);
});
it("shows congratulations, a badge description and the next earned tier in sequence", async () => {
  jest.spyOn(ProfileService, "readSelection").mockResolvedValue(null);
  jest.spyOn(databaseService, "queryOne").mockResolvedValue({ value: "[]" });
  jest.spyOn(databaseService, "readAll").mockResolvedValue([
    {
      id: 1,
      day: "2026-03-08",
      kind: "breakfast",
      name: "Eggs",
      value: 150,
      protein: null,
      carbs: null,
      fibre: null,
      fat: null,
    },
  ]);
  jest.spyOn(databaseService, "execute").mockResolvedValue({ changes: 1, lastInsertRowId: 0 });
  render(
    <JourneyProvider>
      <AchievementProvider>
        <BadgeCelebration />
      </AchievementProvider>
    </JourneyProvider>,
  );
  expect(await screen.findByText(EN_GB.training.congratulations)).toBeVisible();
  expect(screen.getByText(EN_GB.extras.badgesCopy.days.detail)).toBeVisible();
  fireEvent.press(screen.getByText(EN_GB.training.next));
  expect(screen.getByText(EN_GB.extras.badgesCopy.breakfast.detail)).toBeVisible();
  fireEvent.press(screen.getByText(EN_GB.training.done));
  expect(screen.queryByText(EN_GB.training.congratulations)).toBeNull();
});
