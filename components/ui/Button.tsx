import { Colors } from "@/config";
import * as React from "react";
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from "react-native";

export type ButtonPropsType = {
  children: React.ReactNode;
  appearance?: "solid" | "outline" | "dark";
  onPress?: () => void;
  pressableStyle?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<ViewStyle>;
};

export const Button = ({
  onPress,
  children,
  appearance = "solid",
  pressableStyle,
  textStyle,
}: ButtonPropsType) => (
  <Pressable
    style={[
      styles.pressable,
      styles[`${appearance}Pressable`],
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

const styles = StyleSheet.create({
  pressable: {
    borderWidth: 2,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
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
