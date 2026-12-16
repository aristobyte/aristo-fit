import { Colors } from "@/config";
import * as React from "react";
import {
  Pressable,
  type TextStyle,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from "react-native";

export type ButtonPropsType = {
  children: React.ReactNode;
  appearance?: "solid" | "outline" | "dark";
  onPress?: () => void;
  disabled?: boolean;
  pressableStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
};

export function Button({
  onPress,
  disabled = false,
  children,
  appearance = "solid",
  pressableStyle,
  textStyle,
}: ButtonPropsType) {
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
      <Text
        style={[styles.text, styles[`${appearance}Text`], textStyle].filter(
          Boolean,
        )}
      >
        {children}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    borderWidth: 2,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  disabled: { opacity: 0.6 },
  solidPressable: {
    borderColor: Colors.TINT,
    backgroundColor: Colors.TINT,
  },
  outlinePressable: {
    borderColor: Colors.TINT,
    backgroundColor: Colors.PRIMARY,
  },
  darkPressable: {
    borderColor: Colors.PRIMARY,
    backgroundColor: Colors.PRIMARY,
  },
  text: {
    fontFamily: "SF-Regular",
    fontSize: 16,
    fontWeight: "500",
  },
  solidText: {
    color: Colors.PRIMARY,
  },
  outlineText: {
    color: Colors.TINT,
  },
  darkText: {
    color: Colors.TINT,
  },
});
