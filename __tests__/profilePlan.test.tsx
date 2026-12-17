import { fireEvent, render, screen } from "@testing-library/react-native";

import { ProfilePlan } from "../components/Nutrition/ProfilePlan";

jest.mock("../data/currentProfile.json", () => ({
  plan: "recomposition",
  age: 30, sex: "Male", height: 180, weight: 85, goal: 79,
  answers: { Preferences: ["Quick dinners"] },
}));

jest.mock("../components/ui", () => ({
  ...jest.requireActual("../components/ui/Primitives"),
  ...jest.requireActual("../components/ui/Button"),
}));

test("shows the selected plan, alternate meal windows and saved questionnaire", () => {
  render(<ProfilePlan />);
  expect(screen.getByText("85 kg → 79 kg")).toBeVisible();
  expect(screen.getByText("2500 kcal / day")).toBeVisible();
  fireEvent.press(screen.getByText("Weekends"));
  expect(screen.getByText("08:00–10:00")).toBeVisible();
  fireEvent.press(screen.getByText("Weekdays"));
  expect(screen.getByText("08:00–09:30")).toBeVisible();
  fireEvent.press(screen.getByText("Preferences"));
  expect(screen.getByText("Quick dinners")).toBeVisible();
});
