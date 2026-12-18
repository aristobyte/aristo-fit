import { Constants } from "@/services";
import { createThemedStyles } from "@/hooks";
import { StyleSheet } from "react-native";

export const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    box: {
      backgroundColor: colors.surface,
      borderRadius: Constants.CONTROL_RADIUS,
      padding: Constants.CARD_PADDING,
      gap: 12,
    },
  }),
);
