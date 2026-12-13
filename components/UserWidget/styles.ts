import { StyleSheet } from "react-native";

import { Colors } from "@/config";

export const styles = StyleSheet.create({
  identity: { flexDirection: "row", alignItems: "center", gap: 16 },
  identityText: { flex: 1, gap: 6 },
  title: { color: Colors.WHITE, fontSize: 22, fontWeight: "600" },
  detail: { color: Colors.GREY, fontSize: 14 },
  avatar: { width: 68, height: 68, borderRadius: 34, backgroundColor: Colors.PRIMARY },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
});
