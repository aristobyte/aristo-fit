import { StyleSheet } from "react-native";

import { Colors } from "@/config";

export function styling(top: number) {
  return StyleSheet.create({
    container: {
      alignItems: "center",
      backgroundColor: Colors.PRIMARY_BRIGHT,
      flexDirection: "row",
      justifyContent: "space-between",
      paddingHorizontal: 10,
      paddingBottom: 8,
      paddingTop: top + 8,
    },
    pressable: {
      width: 44,
      height: 44,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: Colors.PRIMARY,
      borderRadius: 8,
    },
    spacer: { width: 44 },
    title: {
      flex: 1,
      color: Colors.GREY,
      fontSize: 22,
      fontWeight: "600",
      textAlign: "center",
    },
  });
}
