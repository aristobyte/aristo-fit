import { createThemedStyles } from "@/hooks";
import { Constants } from "@/services";
import * as React from "react";
import { Pressable, type TextStyle, StyleProp, StyleSheet, Text, ViewStyle } from "react-native";

export type ButtonPropsType = {
  children: React.ReactNode;
  accessibilityLabel?: string;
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
  appearance = "solid",
  pressableStyle,
  textStyle,
}: ButtonPropsType) => {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      style={({ pressed }) => [
        styles.pressable,
        styles[`${appearance}Pressable`],
        disabled && styles.disabled,
        pressableStyle,
        pressed && styles.pressed,
      ]}
      onPress={onPress}
    >
      <Text style={[styles.text, styles[`${appearance}Text`], textStyle].filter(Boolean)}>
        {children}
      </Text>
    </Pressable>
  );
};

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    pressable: {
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
    solidPressable: { backgroundColor: colors.accent },
    secondaryPressable: { backgroundColor: colors.selected },
    quietPressable: { backgroundColor: colors.transparent },
    dangerPressable: { backgroundColor: colors.transparent },
    text: {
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
