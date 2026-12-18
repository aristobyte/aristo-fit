import { Constants } from "@/services";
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
    action: { alignSelf: "flex-start", minHeight: Constants.MIN_TOUCH_SIZE, justifyContent: "center" },
    field: { gap: 6 },
  }),
);
