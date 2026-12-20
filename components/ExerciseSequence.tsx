import type { ComponentProps } from "react";
import { View, StyleSheet } from "react-native";
import { useTheme } from "@/hooks";
import { Illustrations } from "@/illustrations";
import { Icons } from "@/icons";

type Exercise = Pick<ComponentProps<typeof Illustrations.ExercisePose>, "id" | "group">;

export const ExerciseSequence = (exercise: Exercise) => {
  const { colors } = useTheme();
  return (
    <View style={[styles.sequence, { backgroundColor: colors.background }]}>
      <Illustrations.ExercisePose {...exercise} start />
      <Icons.ArrowRight color={colors.mutedText} size={18} />
      <Illustrations.ExercisePose {...exercise} />
    </View>
  );
};
const styles = StyleSheet.create({
  sequence: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-evenly",
    borderRadius: 15,
    paddingVertical: 10,
  },
});
