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
      height: Constants.BOTTOM_NAVIGATION_HEIGHT,
      justifyContent: "space-around",
      paddingBottom: Constants.BOTTOM_NAVIGATION_PADDING,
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
      marginTop: 5,
      textAlign: "center",
    },
    active: {},
  }),
);
