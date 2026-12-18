import { StyleSheet, View } from "react-native";
import { createThemedStyles, useTheme } from "@/hooks";
import { Icons } from "@/icons";
import { Constants } from "@/services";
import { CustomPressable, CustomText } from "./Primitives";

export const ActionRow = ({
  label,
  detail,
  onPress,
  add = false,
  divider = false,
}: {
  label: string;
  detail?: string;
  onPress: () => void;
  add?: boolean;
  divider?: boolean;
}) => {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <CustomPressable
      accessibilityLabel={label}
      accessibilityHint={detail}
      onPress={onPress}
      style={({ pressed }) => [styles.row, divider && styles.divider, pressed && styles.pressed]}
    >
      <View style={styles.copy}>
        <CustomText style={styles.label}>{label}</CustomText>
        {detail && <CustomText style={styles.detail}>{detail}</CustomText>}
      </View>
      {add ? (
        <View style={styles.plus}>
          <Icons.Plus color={colors.onAccent} size={20} />
        </View>
      ) : (
        <Icons.ArrowRight color={colors.secondaryText} size={20} />
      )}
    </CustomPressable>
  );
};

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    row: { minHeight: Constants.MIN_TOUCH_SIZE, flexDirection: "row", alignItems: "center", gap: 12 },
    copy: { flex: 1, gap: 4 },
    label: { fontFamily: Constants.Fonts.SEMIBOLD, fontSize: 17 },
    detail: { color: colors.secondaryText, fontSize: 14 },
    plus: {
      backgroundColor: colors.accent,
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
    },
    divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border, paddingTop: 12 },
    pressed: { opacity: 0.7 },
  }),
);
