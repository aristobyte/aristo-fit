import { createThemedStyles } from "@/hooks";
import { Platform, StyleSheet } from "react-native";
import { Constants } from "@/services";

export const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    container: {
      paddingTop: Platform.OS === "android" ? 9 : 6,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
      alignItems: "center",
      backgroundColor: colors.surface,
      elevation: 7,
      flexDirection: "row",
      justifyContent: "space-around",
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: -5 },
      shadowOpacity: 0.05,
      shadowRadius: 7,
      zIndex: Constants.BOTTOM_NAVIGATION_Z_INDEX,
    },
    pressable: {
      flex: 1,
      minHeight: Constants.BOTTOM_NAVIGATION_HEIGHT,
      alignItems: "center",
      justifyContent: "center",
    },
    linkContainer: {
      maxWidth: "100%",
      alignItems: "center",
      justifyContent: "space-between",
    },
    text: {
      color: colors.text,
      includeFontPadding: false,
      fontSize: 12,
      fontWeight: "600",
      marginTop: 4,
      textAlign: "center",
    },
    highlight: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 18,
      backgroundColor: colors.selected,
    },
  }),
);
