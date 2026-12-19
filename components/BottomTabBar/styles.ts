import { createThemedStyles } from "@/hooks";
import { StyleSheet } from "react-native";
import { Constants } from "@/services";

export const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    container: {
      ...StyleSheet.absoluteFillObject,
      alignItems: "center",
      backgroundColor: colors.surface,
      elevation: 7,
      flexDirection: "row",
      justifyContent: "space-around",
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: -5 },
      shadowOpacity: 0.05,
      shadowRadius: 7,
      top: "auto",
      zIndex: Constants.BOTTOM_NAVIGATION_Z_INDEX,
    },
    pressable: {
      height: "100%",
      alignItems: "center",
      justifyContent: "center",
    },
    linkContainer: {
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "space-between",
    },
    text: {
      color: colors.text,
      fontFamily: Constants.Fonts.REGULAR,
      fontSize: 12,
      fontWeight: "600",
      marginTop: 2,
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
