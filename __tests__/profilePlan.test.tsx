import { router } from "expo-router";
import { planTypes, resolvePlan, type PlanType } from "../data/plan";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { PlanCard, ProfilePlan } from "../components/Nutrition/ProfilePlan";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

jest.mock("../data/currentProfile.json", () => ({
  plan: "recomposition",
  age: 30,
  sex: "Male",
  height: 180,
  weight: 85,
  goal: 79,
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

test("opens the plan route from the selected profile card", () => {
  render(<ProfilePlan />);
  fireEvent.press(screen.getByRole("button", { name: "Body recomposition" }));
  expect(router.push).toHaveBeenCalledWith("/user/plan");
});

test.each(Object.keys(planTypes) as PlanType[])(
  "%s accepts individual targets and renders its card",
  (type) => {
    const targets = { calories: 2317, protein: 137, carbs: 272, fat: 76, fibre: 29, water: 2200 };
    const selection = resolvePlan({ plan: type, targets, guidance: [["Fruit", "200 g"]] })!;
    expect(selection).toMatchObject({ ...targets, type, guidance: [["Fruit", "200 g"]] });
    expect(selection.schedule.reduce((sum, meal) => sum + meal[3], 0)).toBe(targets.calories);
    expect(selection.schedule.reduce((sum, meal) => sum + meal[4], 0)).toBe(targets.protein);
    render(<PlanCard selection={selection} />);
    expect(screen.getByText(planTypes[type].title)).toBeVisible();
    expect(screen.getByText(planTypes[type].description)).toBeVisible();
    expect(screen.getByText("2317 kcal / day")).toBeVisible();
  },
);
