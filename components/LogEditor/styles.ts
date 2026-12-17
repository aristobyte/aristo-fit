import { StyleSheet } from "react-native";

import { Colors } from "@/config";

export const styles = StyleSheet.create({
  detail: { color: Colors.GREY, fontSize: 14 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
  },
  action: { alignSelf: "flex-start", minHeight: 44, justifyContent: "center" },
  field: { gap: 6 },
});
