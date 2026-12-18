import { Constants } from "@/services";
import { createThemedStyles } from "@/hooks";
import { StyleSheet } from "react-native";

export const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    cardTitle: { color: colors.text, fontSize: 18, fontWeight: "600" },
    value: { color: colors.text, fontSize: 23, fontWeight: "700" },
    detail: { color: colors.secondaryText, fontSize: 14 },
    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: 8,
    },
    totals: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
    total: { flexGrow: 1, minWidth: 75, gap: 3 },
    track: { height: 6, backgroundColor: colors.background, borderRadius: 3, overflow: "hidden" },
    fill: { height: "100%", backgroundColor: colors.accent },
    entry: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.border,
      paddingTop: 10,
      minHeight: Constants.MIN_TOUCH_SIZE,
    },
    entryName: { flexShrink: 1, color: colors.text, fontSize: 15 },
    action: { alignSelf: "flex-end" },
    summary: { flexGrow: 1, flexBasis: 124, gap: 5 },
    trailing: { marginLeft: "auto" },
  }),
);
