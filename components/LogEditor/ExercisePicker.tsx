import { useState } from "react";
import { BottomSheetTextInput } from "@gorhom/bottom-sheet";
import { useContent, useExercises } from "@/hooks";
import { Constants } from "@/services";
import { ActionRow, CustomInput, Button, CustomText } from "../ui";
export const ExercisePicker = ({
  notes,
  onChange,
}: {
  notes: string;
  onChange: (text: string) => void;
}) => {
  const [expanded, show] = useState(false);
  const [query, search] = useState("");
  const { training, extras } = useContent();
  const exercises = useExercises();
  const results = exercises.filter(
    (item) =>
      item.name.toLowerCase().includes(query.trim().toLowerCase()) &&
      notes.length + item.name.length + 1 <= Constants.NOTES_MAX_LENGTH,
  );
  return (
    <>
      <Button
        icon={expanded ? "Times" : "Dumbbell"}
        appearance="secondary"
        onPress={() => show(!expanded)}
      >
        {expanded ? training.clear : training.select}
      </Button>
      {expanded && (
        <>
          <CustomInput
            as={BottomSheetTextInput}
            accessibilityLabel={training.search}
            placeholder={training.search}
            value={query}
            onChangeText={search}
          />
          {!results.length && <CustomText>{extras.noMatches}</CustomText>}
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
        </>
      )}
    </>
  );
};
