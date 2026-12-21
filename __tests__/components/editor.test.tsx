import { useEffect, useRef } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { LogEntryForm } from "@/components";
import { EN_GB } from "@/content";
import { useLogEditor } from "@/hooks";

const editor = {
  kind: "exercise",
  named: true,
  exerciseId: "pulldown-1",
  defaults: { name: "Neutral-grip pulldown", value: 0 },
} as const;
const { fields } = EN_GB.planner;
const energy = EN_GB.log.editor.burned;
function mount(weight?: number) {
  const save = jest.fn().mockResolvedValue(undefined);
  const dismiss = jest.fn();
  const ExerciseForm = () => {
    const form = useLogEditor({ editor, dayWeight: weight, save, remove: jest.fn() });
    const initialise = useRef(form.reset);
    useEffect(() => {
      initialise.current(editor);
    }, []);
    return <LogEntryForm form={form} dismiss={dismiss} confirmRemoval={jest.fn()} />;
  };
  render(<ExerciseForm />);
  return { save, dismiss };
}
function enter(label: string, value: string) {
  fireEvent.changeText(screen.getByLabelText(label), value);
}
function submit() {
  fireEvent.press(screen.getByText(EN_GB.common.save));
}

test("the pulldown placeholder and saved estimate follow load changes without filling the override", async () => {
  const { save, dismiss } = mount(101);
  for (const [kg, kcal] of [
    ["", "29"],
    ["20", "35"],
    ["60", "41"],
    ["20", "35"],
  ]) {
    enter(fields.load, kg);
    expect(screen.getByPlaceholderText(kcal)).toHaveDisplayValue("");
  }
  submit();
  await waitFor(() => expect(dismiss).toHaveBeenCalledTimes(1));
  const [entry] = save.mock.calls[0];
  expect(entry.value).toBe(35);
  expect(JSON.parse(entry.session)).toMatchObject({
    load: "20",
    estimated: true,
    exerciseId: "pulldown-1",
  });
});

test("an explicit override survives edits, a failed save and retry", async () => {
  const { save, dismiss } = mount(101);
  save.mockRejectedValueOnce(new Error("storage"));
  enter(energy, "47");
  enter(fields.load, "60");
  submit();
  expect(await screen.findByRole("alert")).toHaveTextContent(EN_GB.log.editor.saveError);
  expect(dismiss).not.toHaveBeenCalled();
  expect(screen.getByLabelText(energy)).toHaveDisplayValue("47");
  submit();
  await waitFor(() => expect(dismiss).toHaveBeenCalledTimes(1));
  expect(save.mock.calls[1][0].value).toBe(47);
  expect(JSON.parse(save.mock.calls[1][0].session).estimated).toBe(false);
});
test.each([
  [fields.sets, "0"],
  [fields.reps, "2.5"],
  [fields.load, "-3"],
  [fields.minutes, "1441"],
])("rejects invalid %s before attempting storage", (label, value) => {
  const { save } = mount(75);
  enter(label, value);
  submit();
  expect(screen.getByRole("alert")).toHaveTextContent(EN_GB.planner.invalid);
  expect(save).not.toHaveBeenCalled();
});
test("switching to cardio replaces lifting fields and still permits manual energy without a body weight", async () => {
  const { save, dismiss } = mount();
  fireEvent.press(screen.getByText(EN_GB.planner.modes.cardio));
  expect(screen.queryByLabelText(fields.load)).toBeNull();
  expect(screen.getByLabelText(fields.distance)).toBeVisible();
  enter(energy, "185");
  submit();
  await waitFor(() => expect(dismiss).toHaveBeenCalled());
  expect(save.mock.calls[0][0].value).toBe(185);
});
