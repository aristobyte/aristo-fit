import { useReducedMotion, useMotion } from "@/context";
import type { AccentTone } from "@/types";
import { ActivityIndicator } from "react-native";
import { Icons, IconActivation } from "@/icons";
import { createThemedStyles, useTheme } from "@/hooks";
import { Constants, Utils } from "@/services";
import * as React from "react";
import {
  Animated,
  useAnimatedValue,
  Pressable,
  type TextStyle,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from "react-native";

export type ButtonPropsType = {
  busy?: boolean;
  selected?: boolean;
  animate?: boolean;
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

const MotionButton = Animated.createAnimatedComponent(Pressable);
export const Button = ({
  animate = false,
  busy = false,
  selected,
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
  const transition = useMotion();
  const reduced = useReducedMotion();
  const [pulse, setPulse] = React.useState(0);
  const scale = useAnimatedValue(1);
  const press = (down: boolean) => {
    if (!reduced)
      Animated.timing(scale, {
        toValue: down ? 0.96 : 1,
        duration: down ? 85 : 150,
        useNativeDriver: true,
      }).start();
  };
  const styles = useStyles();
  const { colors } = useTheme();
  const Icon = icon && Icons[icon];
  const tint = colors[tone];
  return (
    <MotionButton
      onPressIn={() => press(true)}
      onPressOut={() => press(false)}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || busy, selected, busy }}
      disabled={disabled || busy}
      style={[
        styles.pressable,
        appearance === "danger" && styles.dangerPressable,
        appearance === "quiet" && styles.quietPressable,
        appearance === "solid" && { backgroundColor: tint },
        appearance === "secondary" && { backgroundColor: Utils.mix(colors.surface, tint, 0.11) },
        disabled && styles.disabled,
        pressableStyle,
        !reduced && { transform: [{ scale }] },
      ]}
      onPress={() => {
        if (animate || selected !== undefined) transition();
        if (!reduced && selected === undefined && icon) setPulse((n) => n + 1);
        onPress?.();
      }}
    >
      {busy ? (
        <ActivityIndicator color={appearance === "solid" ? colors.onAccent : tint} />
      ) : (
        <IconActivation.Provider value={reduced ? false : (selected ?? pulse)}>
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
        </IconActivation.Provider>
      )}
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
    </MotionButton>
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

    disabled: { opacity: 0.5 },

    quietPressable: { backgroundColor: colors.transparent },
    dangerPressable: { flexDirection: "row", gap: 8, backgroundColor: colors.dangerSurface },
    text: {
      flexShrink: 1,
      textAlign: "center",
      fontWeight: Constants.Fonts.SEMIBOLD,
      fontSize: 16,
    },
    solidText: { color: colors.onAccent },
    secondaryText: { color: colors.accent },
    quietText: { color: colors.secondaryText },
    dangerText: { color: colors.crimson },
  }),
);
