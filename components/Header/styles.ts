import { Constants } from "@/services";
import { createThemedStyles } from "@/hooks";
import { StyleSheet } from "react-native";

export const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    container: {
      alignItems: "center",
      backgroundColor: colors.surface,
      flexDirection: "row",
      justifyContent: "space-between",
      paddingHorizontal: Constants.HEADER_SIDE_PADDING,
      zIndex: Constants.HEADER_Z_INDEX,
    },
    pressable: {
      width: Constants.MIN_TOUCH_SIZE,
      height: Constants.MIN_TOUCH_SIZE,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.background,
      borderRadius: Constants.CONTROL_RADIUS,
    },
    spacer: { width: Constants.MIN_TOUCH_SIZE },
    heading: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
    title: {
      flexShrink: 1,
      color: colors.secondaryText,
      fontSize: 22,
      fontWeight: "600",
      textAlign: "center",
    },
  }),
);
