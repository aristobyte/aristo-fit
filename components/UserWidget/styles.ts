import { createThemedStyles } from "@/hooks";
import { StyleSheet } from "react-native";

export const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    identity: { flexDirection: "row", alignItems: "center", gap: 16 },
    identityText: { flex: 1, gap: 6 },
    title: { color: colors.text, fontSize: 22, fontWeight: "600" },
    detail: { color: colors.secondaryText, fontSize: 14 },
    avatar: { width: 68, height: 68, borderRadius: 34, backgroundColor: colors.background },
    edit: { alignSelf: "flex-end" },
    actions: { justifyContent: "flex-end", flexDirection: "row", flexWrap: "wrap", gap: 8 },
  }),
);
