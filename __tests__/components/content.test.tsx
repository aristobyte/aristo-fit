import type { AppConfig } from "@/types";
import { render, screen } from "@testing-library/react-native";
import { Text } from "react-native";
import { EN_GB } from "@/content";
import { ConfigService } from "@/services";
import { ConfigProvider, ContentProvider, useProfileDetails } from "@/context";
import { useConfig, useTranslation, useRecipes } from "@/hooks";

jest.mock("@/data", () => ({
  ...jest.requireActual("@/data"),
  currentProfile: {
    plan: "maintenance",
    choices: { sex: "Female" },
    answers: { "About you": ["Sex · Female", "My note"] },
  },
}));

function Preview() {
  const { pages } = useConfig();
  const waist = pages.flatMap((page) => page.fields).find((field) => field.key === "waist")!;
  const t = useTranslation();
  const [first] = useRecipes();
  const { answers } = useProfileDetails();
  return (
    <Text>
      {[
        t(waist.label),
        first.name,
        first.id,
        first.defaults.value,
        ...Object.values(answers).flat(),
      ].join(" / ")}
    </Text>
  );
}

it("updates a mounted screen's labels, recipe and saved answers while preserving IDs and nutrition", () => {
  const view = (value: typeof EN_GB) => (
    <ContentProvider value={value}>
      <ConfigProvider>
        <Preview />
      </ConfigProvider>
    </ContentProvider>
  );
  const { rerender } = render(view(EN_GB));
  const original = screen.getByText(/Waist circumference/).props.children as string;
  expect(original).toContain("My note / Sex · Female");
  rerender(
    view({
      ...EN_GB,
      about: {
        ...EN_GB.about,
        waist: { ...EN_GB.about.waist, label: "Waist" },
        sex: { ...EN_GB.about.sex, options: { ...EN_GB.about.sex.options, female: "Woman" } },
      },
      recipes: { ...EN_GB.recipes, meal1: { ...EN_GB.recipes.meal1, name: "Egg breakfast" } },
    }),
  );
  expect(
    screen.getByText(
      original
        .replace("Waist circumference", "Waist")
        .replace(EN_GB.recipes.meal1.name, "Egg breakfast")
        .replace("Female", "Woman"),
    ),
  ).toBeTruthy();
});

function RecipeCalories() {
  const [first] = useRecipes();
  return <Text testID="calories">{first.defaults.value}</Text>;
}

it("recalculates nutrition when the provider changes ingredient values", () => {
  const config = ConfigService.defaults;
  const [kcal, protein, carbs, fat, fibre] = config.foods.egg;
  const view = (value: AppConfig) => (
    <ConfigProvider value={value}>
      <RecipeCalories />
    </ConfigProvider>
  );
  const { rerender } = render(view(config));
  const before = Number(screen.getByTestId("calories").props.children);
  rerender(
    view({ ...config, foods: { ...config.foods, egg: [kcal + 100, protein, carbs, fat, fibre] } }),
  );
  const after = Number(screen.getByTestId("calories").props.children);
  expect(after - before).toBe(config.recipes[0].amounts.egg);
  expect(config.foods.egg[0]).toBe(kcal);
});
