import { StyleSheet } from "react-native";

import { Colors } from "@/config";

export const styles = StyleSheet.create({
  date: { color: Colors.GREY, fontSize: 14, marginBottom: 2 },
  cardTitle: { color: Colors.WHITE, fontSize: 18, fontWeight: "600" },
  value: { color: Colors.WHITE, fontSize: 26, fontWeight: "700" },
  detail: { color: Colors.GREY, fontSize: 14 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
  },
  totals: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  total: { flexGrow: 1, minWidth: 75, gap: 3 },
  track: { height: 6, backgroundColor: Colors.PRIMARY, borderRadius: 3, overflow: "hidden" },
  fill: { height: "100%", backgroundColor: Colors.TINT },
  entry: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.GREY,
    paddingTop: 10,
    minHeight: 44,
  },
  entryName: { flexShrink: 1, color: Colors.WHITE, fontSize: 15 },
  action: { alignSelf: "flex-start", minHeight: 44, justifyContent: "center" },
  backdrop: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.65)",
    padding: 20,
  },
  modalContent: { flexGrow: 1, justifyContent: "center" },
  field: { gap: 6 },
});
