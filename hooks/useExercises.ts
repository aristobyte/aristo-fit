import { useConfig } from "./useConfig";
import { useMemo } from "react";
import { useContent } from "./useContent";
export function useExercises() {
  const { equipment } = useConfig();
  const { movements } = useContent().training;
  return useMemo(
    function () {
      return movements.flatMap(([move, group, setup, motion, variants]) =>
        variants.map(([name, cue], index) => ({
          id: move + "-" + index,
          name,
          equipment: equipment[move],
          move,
          group,
          setup,
          motion,
          cue,
        })),
      );
    },
    [movements, equipment],
  );
}
