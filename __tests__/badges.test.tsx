import "react-native-gesture-handler/jestSetup";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { AchievementsSection } from "@/components";
import { databaseService, ConfigService } from "@/services";
import { EN_GB } from "@/content";
jest.mock("expo-router", () => ({ useFocusEffect: jest.requireActual("react").useEffect }));
jest.mock("@gorhom/bottom-sheet", () => ({}));
afterEach(() => {
  jest.restoreAllMocks();
});
it("shows badge details and filters earned and in-progress milestones", async () => {
  jest
    .spyOn(databaseService, "readAll")
    .mockResolvedValue([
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
