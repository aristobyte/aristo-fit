import { Image } from "react-native";
import { Illustrations } from "@/illustrations";
import { TrainingSchedule } from "../TrainingSchedule";
import { PlannedMeals } from "../Nutrition/PlannedMeals";
import { useState } from "react";
import { useRouter } from "expo-router";
import { useContent, useRecipes, useExercises, useConfig } from "@/hooks";
import { usePreferences } from "@/context";
import { Utils } from "@/services";
import type { Editor, EntryKind } from "@/types";
import { Box } from "../Box";
import { FilterResults, ActionRow, Button, CustomText, TypeFilter } from "../ui";

export const EntryChooser = ({
  kind,
  open,
  leave,
}: {
  kind: EntryKind;
  open: (editor: Editor) => void;
  leave: (action: () => void) => void;
}) => {
  const { options } = usePreferences();
  const { picker, training, extras, log } = useContent();
  const { entryStyles } = useConfig();
  const { tone, icon } = entryStyles[kind];
  const router = useRouter();
  const [type, choose] = useState("all");
  const workout = kind === "exercise";
  const recipes = useRecipes(options.favourites);
  const exercises = useExercises();
  const mine = options.templates
    .filter((item) => item.kind === kind && (!workout || Utils.matchesWorkout(item, type)))
    .map((item) => ({
      id: item.key,
      thumbnail: undefined,
      name: item.name,
      notes: item.notes,
      defaults: {
        name: item.name,
        value: item.value,
        session: item.session,
        protein: item.protein,
        carbs: item.carbs,
        fat: item.fat,
        fibre: item.fibre,
      },
    }));
  const builtIn = workout
    ? exercises
        .filter((item) => options.workouts.includes(item.id) && Utils.matchesWorkout(item, type))
        .map((item) => ({
          id: item.id,
          thumbnail: <Illustrations.ExercisePose id={item.id} group={item.group} size={52} />,
          name: item.name,
          notes: item.cue,
          defaults: { name: item.name, value: 0 },
        }))
    : recipes
        .filter((item) => Utils.matchesMeal(item.kind, kind))
        .map((item) => ({
          id: item.id,
          name: item.name,
          notes: "",
          defaults: item.defaults,
          thumbnail: (
            <Image source={item.images[0]} style={{ width: 52, height: 52, borderRadius: 10 }} />
          ),
        }));
  const picks = [...mine, ...builtIn];
  const browse = (saved: boolean) =>
    leave(() =>
      router.navigate({
        pathname: workout
          ? saved
            ? "/settings/workouts"
            : "/workout"
          : saved
            ? "/settings/saved"
            : "/discover",
        params: { type: workout ? type : kind, request: String(Date.now()) },
      }),
    );
  return (
    <Box>
      {workout ? <TrainingSchedule picker={{ open, type }} /> : <PlannedMeals kind={kind} open={open} />}
      {workout && (
        <TypeFilter
          wrap
          options={{ all: training.all, gym: training.gym, ...training.groups }}
          value={type}
          onChange={choose}
        />
      )}
      <Button icon={workout ? "Dumbbell" : "Book"} tone={tone} onPress={() => browse(false)}>
        {workout ? picker.browseExercises : picker.browseMeals}
      </Button>
      <Button icon="Heart" tone={tone} appearance="secondary" onPress={() => browse(true)}>
        {workout ? training.saved : extras.favourites}
      </Button>
      <Button animate icon="Plus" appearance="quiet" onPress={() => open({ kind, named: true })}>
        {picker.manual}
      </Button>
      <CustomText style={{ fontWeight: "600", fontSize: 18 }}>{picker.quick}</CustomText>
      <FilterResults criteria={[type]}>
        {!picks.length && <CustomText>{picker.empty}</CustomText>}
        {picks.slice(0, 6).map(({ id, name, notes, defaults, thumbnail }, index) => (
          <ActionRow
            key={id}
            thumbnail={thumbnail}
            label={name}
            icon={icon}
            tone={tone}
            divider={index > 0}
            detail={workout ? log.kinds.exercise : log.calories(defaults.value)}
            onPress={() =>
              open({ kind, named: true, defaults, notes, exerciseId: workout ? id : undefined })
            }
          />
        ))}
      </FilterResults>
    </Box>
  );
};
