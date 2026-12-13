import { Colors, HEADER_Z_INDEX } from "@/config";
import { StyleSheet } from "react-native";

export const styling = ({
  paddingTop,
  height,
}: {
  paddingTop: number;
  height: number;
}) =>
  StyleSheet.create({
    container: {
      ...StyleSheet.absoluteFillObject,
      alignItems: "center",
      bottom: "auto",
      backgroundColor: Colors.PRIMARY_BRIGHT,
      elevation: 7,
      flexDirection: "row",
      maxHeight: height,
      justifyContent: "space-between",
      paddingHorizontal: 10,
      paddingBottom: 10,
      paddingTop: paddingTop + 10,
      shadowColor: Colors.BLACK,
      shadowOffset: { width: 0, height: 5 },
      shadowOpacity: 0.05,
      shadowRadius: 7,
      width: "100%",
      zIndex: HEADER_Z_INDEX,
    },
    pressable: {
      backgroundColor: Colors.PRIMARY,
      borderRadius: 8,
      padding: 8,
    },
    hiddenPressable: {
      opacity: 0,
    },
    title: {
      color: Colors.GREY,
      fontFamily: "SF-Regular",
      fontSize: 16,
      fontWeight: "600",
      marginHorizontal: "auto",
      textAlign: "center",
    },
    profileImg: {
      height: 24,
      width: 24,
    },
  });
