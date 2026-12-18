import { createThemedStyles } from "@/hooks";
import { StyleSheet } from "react-native";

export const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    detail: { color: colors.secondaryText, fontSize: 14 },
    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: 8,
    },
    actions: { flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-end", gap: 8 },
    confirm: { flexGrow: 1, flexBasis: 144 },
    field: { gap: 6 },
  }),
);
