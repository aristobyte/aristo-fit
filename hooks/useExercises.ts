import { useConfig } from "./useConfig";
import { useMemo } from "react";
import { useContent } from "./useContent";
export function useExercises() {
  const { equipment } = useConfig();
  const { movements, gymLibrary, safety } = useContent().training;
  return useMemo(
    function () {
      const original = movements.flatMap(([move, group, setup, motion, variants]) =>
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
      const extra = gymLibrary.flatMap(([move, group, equipment, setup, motion, names]) =>
        names.map((name, index) => ({
          id: move + "-" + index,
          name,
          move,
          group,
          equipment,
          setup,
          motion,
          cue: safety,
        })),
      );
      return [...original, ...extra];
    },
    [movements, equipment, gymLibrary, safety],
  );
}
