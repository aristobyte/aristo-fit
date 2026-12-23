import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { EN_GB } from "@/content";
import { PlannedMeals, TrainingSchedule } from "@/components";
import { LogViewContext, PreferencesProvider, JourneyProvider } from "@/context";
import { databaseService, PlanningService, ProfileService, Utils } from "@/services";
import type { ReactNode } from "react";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
const openEditor = jest.fn();
let persisted = "{}";
beforeEach(() => {
  jest.spyOn(ProfileService, "readSelection").mockResolvedValue({
    age: 26,
    weight: 101,
    height: 185,
    sex: "male",
    plan: "recomposition",
    answers: {},
    choices: { sessions: "3" },
  });
  jest.spyOn(databaseService, "queryOne").mockImplementation(async () => ({ value: persisted }));
  jest.spyOn(databaseService, "execute").mockImplementation(async (_, data) => {
    persisted = String(data);
    return { changes: 1, lastInsertRowId: 0 };
  });
  jest.spyOn(Utils, "today").mockReturnValue({ date: new Date(2028, 1, 1, 12), key: "2028-02-01" });
});
afterEach(() => {
  jest.restoreAllMocks();
  jest.clearAllMocks();
  persisted = "{}";
});
function show(children: ReactNode, month = 1) {
  return render(
    <PreferencesProvider>
      <JourneyProvider>
        <LogViewContext.Provider
          value={{ entries: [], date: new Date(2028, month, 1, 12), openEditor, scrollToTop: jest.fn() }}
        >
          {children}
        </LogViewContext.Provider>
      </JourneyProvider>
    </PreferencesProvider>,
  );
}
test("a swapped breakfast is the first quick choice on the same day next month", async () => {
  const app = show(<PlannedMeals />);
  const buttons = await screen.findAllByText(EN_GB.planner.swap);
  fireEvent.press(buttons[0]);
  const choices = screen.getAllByLabelText(/^Replace breakfast/);
  fireEvent.press(choices[0]);
  await waitFor(() => expect(JSON.parse(persisted).swaps?.["recomposition/1/breakfast"]).toBeTruthy());
  const id = JSON.parse(persisted).swaps["recomposition/1/breakfast"] as keyof typeof EN_GB.recipes;
  app.unmount();
  show(<PlannedMeals kind="breakfast" open={openEditor} />, 2);
  fireEvent.press(await screen.findByText(EN_GB.recipes[id].name));
  expect(openEditor).toHaveBeenCalledWith(
    expect.objectContaining({
      kind: "breakfast",
      defaults: expect.objectContaining({ name: EN_GB.recipes[id].name, value: expect.any(Number) }),
    }),
  );
});
test("calendar shows leap day, allows previews without future logging and opens scheduled exercises", async () => {
  show(<TrainingSchedule monthly />);
  await screen.findByText("29");
  expect(screen.queryByText("30")).toBeNull();
  fireEvent.press(screen.getByLabelText(EN_GB.training.logWorkout + " · Seated leg press"));
  expect(openEditor).toHaveBeenCalledWith(
    expect.objectContaining({ exerciseId: "legPress-0", sessionMinutes: expect.any(Number) }),
  );
  fireEvent.press(screen.getByText("29"));
  expect(screen.getByText(EN_GB.planner.future)).toBeVisible();
  expect(screen.queryByLabelText(/Log workout ·/)).toBeNull();
  fireEvent.press(screen.getByLabelText(EN_GB.planner.next));
  expect(screen.getByText("31")).toBeVisible();
});

test("today's Add button and the exercise sheet thumbnail open the same planned workout", async () => {
  const app = show(<TrainingSchedule />);
  fireEvent.press(await screen.findByLabelText(EN_GB.training.logWorkout + " · Seated leg press"));
  const editor = openEditor.mock.calls[0][0];
  expect(editor).toMatchObject({
    kind: "exercise",
    exerciseId: "legPress-0",
    sessionMinutes: expect.any(Number),
    defaults: { name: "Seated leg press", value: 0 },
  });
  app.unmount();
  const open = jest.fn();
  const sheet = show(<TrainingSchedule picker={{ open, type: "all" }} />);
  fireEvent.press(await screen.findByText("Seated leg press"));
  expect(open).toHaveBeenCalledWith(editor);
  expect(screen.queryByText(EN_GB.planner.full)).toBeNull();
  sheet.unmount();
  show(<TrainingSchedule picker={{ open, type: "cardio" }} />);
  await screen.findByText(EN_GB.planner.today);
  expect(screen.queryByText("Seated leg press")).toBeNull();
});

test("keeps suggestion sections visible on a recovery day without matching meals", async () => {
  jest.spyOn(PlanningService, "training").mockReturnValue([]);
  jest.spyOn(PlanningService, "meals").mockReturnValue([]);
  show(
    <>
      <TrainingSchedule />
      <PlannedMeals />
    </>,
  );
  expect(await screen.findByText(EN_GB.planner.rest)).toBeVisible();
  expect(screen.getByText(EN_GB.planner.recover)).toBeVisible();
  expect(screen.getByRole("header", { name: EN_GB.planner.today })).toBeVisible();
  expect(screen.getByRole("header", { name: EN_GB.planner.meals })).toBeVisible();
  expect(screen.getAllByText(EN_GB.planner.noMeal).length).toBeGreaterThan(0);
});
