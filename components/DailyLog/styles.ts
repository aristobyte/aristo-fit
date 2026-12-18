import { createThemedStyles } from "@/hooks";
import { StyleSheet } from "react-native";

export const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    date: { color: colors.secondaryText, fontSize: 14, marginBottom: 2 },
  }),
);
