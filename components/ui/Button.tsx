import { createThemedStyles } from "@/hooks";
import { Constants } from "@/services";
import * as React from "react";
import { Pressable, type TextStyle, StyleProp, StyleSheet, Text, ViewStyle } from "react-native";

export type ButtonPropsType = {
  children: React.ReactNode;
  appearance?: "solid" | "outline" | "dark";
  onPress?: () => void;
  disabled?: boolean;
  pressableStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
};

export const Button = ({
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
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      style={[
        styles.pressable,
        styles[`${appearance}Pressable`],
        disabled && styles.disabled,
        pressableStyle,
      ].filter(Boolean)}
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
      borderWidth: 2,
      borderRadius: Constants.CONTROL_RADIUS,
      paddingVertical: 8,
      paddingHorizontal: 14,
    },
    disabled: { opacity: 0.6 },
    solidPressable: {
      borderColor: colors.accent,
      backgroundColor: colors.accent,
    },
    outlinePressable: {
      borderColor: colors.accent,
      backgroundColor: colors.background,
    },
    darkPressable: {
      borderColor: colors.background,
      backgroundColor: colors.background,
    },
    text: {
      fontFamily: Constants.Fonts.REGULAR,
      fontSize: 16,
      fontWeight: "500",
    },
    solidText: {
      color: colors.onAccent,
    },
    outlineText: {
      color: colors.accent,
    },
    darkText: {
      color: colors.accent,
    },
  }),
);
