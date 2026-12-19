import type { AccentTone } from "@/types";
import { Icons } from "@/icons";
import { createThemedStyles, useTheme } from "@/hooks";
import { Constants, Utils } from "@/services";
import * as React from "react";
import { Pressable, type TextStyle, StyleProp, StyleSheet, Text, ViewStyle } from "react-native";

export type ButtonPropsType = {
  children?: React.ReactNode;
  accessibilityLabel?: string;
  icon?: keyof typeof Icons;
  tone?: AccentTone;
  appearance?: "solid" | "secondary" | "quiet" | "danger";
  onPress?: () => void;
  disabled?: boolean;
  pressableStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
};

export const Button = ({
  accessibilityLabel,
  onPress,
  disabled = false,
  children,
  icon,
  tone = "accent",
  appearance = "solid",
  pressableStyle,
  textStyle,
}: ButtonPropsType) => {
  const styles = useStyles();
  const { colors } = useTheme();
  const Icon = icon && Icons[icon];
  const tint = colors[tone];
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      style={({ pressed }) => [
        styles.pressable,
        appearance === "danger" && styles.dangerPressable,
        appearance === "quiet" && styles.quietPressable,
        appearance === "solid" && { backgroundColor: tint },
        appearance === "secondary" && { backgroundColor: Utils.mix(colors.surface, tint, 0.11) },
        disabled && styles.disabled,
        pressableStyle,
        pressed && styles.pressed,
      ]}
      onPress={onPress}
    >
      {Icon && appearance !== "danger" && (
        <Icon
          size={19}
          color={
            appearance === "solid"
              ? colors.onAccent
              : appearance === "quiet"
                ? colors.secondaryText
                : tint
          }
        />
      )}
      {appearance === "danger" && <Icons.Trash size={20} color={colors.crimson} />}
      {children != null && (
        <Text
          style={[
            styles.text,
            styles[`${appearance}Text`],
            appearance === "secondary" && { color: tint },
            textStyle,
          ].filter(Boolean)}
        >
          {children}
        </Text>
      )}
    </Pressable>
  );
};

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    pressable: {
      flexDirection: "row",
      gap: 7,
      minHeight: Constants.MIN_TOUCH_SIZE,
      alignItems: "center",
      justifyContent: "center",
      maxWidth: "100%",
      borderRadius: Constants.CONTROL_RADIUS,
      paddingVertical: 8,
      paddingHorizontal: 14,
    },
    pressed: { opacity: 0.76 },
    disabled: { opacity: 0.5 },

    quietPressable: { backgroundColor: colors.transparent },
    dangerPressable: { flexDirection: "row", gap: 8, backgroundColor: colors.dangerSurface },
    text: {
      flexShrink: 1,
      textAlign: "center",
      fontFamily: Constants.Fonts.SEMIBOLD,
      fontSize: 16,
    },
    solidText: { color: colors.onAccent },
    secondaryText: { color: colors.accent },
    quietText: { color: colors.secondaryText },
    dangerText: { color: colors.crimson },
  }),
);
