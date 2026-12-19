import { EmptyState } from "../EmptyState";
import { useState } from "react";
import { BottomSheetTextInput } from "@gorhom/bottom-sheet";
import { useContent, useExercises } from "@/hooks";
import { Constants } from "@/services";
import { FilterResults, Reveal, ActionRow, CustomInput, Button } from "../ui";
export const ExercisePicker = ({
  notes,
  onChange,
}: {
  notes: string;
  onChange: (text: string) => void;
}) => {
  const [expanded, show] = useState(false);
  const [query, search] = useState("");
  const { training, extras, diary } = useContent();
  const exercises = useExercises();
  const results = exercises.filter(
    (item) =>
      [item.name, item.equipment && training.equipment[item.equipment]]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()) &&
      notes.length + item.name.length + 1 <= Constants.NOTES_MAX_LENGTH,
  );
  return (
    <>
      <Button
        selected={expanded}
        icon={expanded ? "Times" : "Dumbbell"}
        appearance="secondary"
        onPress={() => show(!expanded)}
      >
        {expanded ? training.clear : training.select}
      </Button>
      <Reveal open={expanded}>
        <CustomInput
          as={BottomSheetTextInput}
          accessibilityLabel={training.search}
          placeholder={training.search}
          value={query}
          onChangeText={search}
        />
        <FilterResults criteria={[query]}>
          {!results.length && (
            <EmptyState
              compact
              scene="search"
              title={diary.search}
              detail={extras.noMatches}
              action={{ label: diary.reset, onPress: () => search("") }}
            />
          )}
          {results.slice(0, 5).map(({ name, id }) => (
            <ActionRow
              key={id}
              label={name}
              add
              onPress={() => {
                onChange([notes, name].filter(Boolean).join("\n"));
                search("");
                show(false);
              }}
            />
          ))}
        </FilterResults>
      </Reveal>
    </>
  );
};
