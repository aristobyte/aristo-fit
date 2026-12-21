import { IconActivation } from "@/icons";
import { useMotion, useReducedMotion } from "@/context";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { createThemedStyles, useTheme } from "@/hooks";

import { useState, type ComponentType, type ReactNode } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type PressableProps,
  type TextInputProps,
  type TextProps,
} from "react-native";

import { Constants } from "@/services";

export const CustomText = ({ style, ...props }: TextProps) => {
  const styles = useStyles();
  return <Text {...props} style={[styles.text, style]} />;
};

export const CustomPressable = ({
  animate,
  onPress,
  ...props
}: PressableProps & { animate?: boolean }) => {
  const transition = useMotion();
  const reduced = useReducedMotion();
  const [pulse, setPulse] = useState(0);
  const state = props.accessibilityState;
  const active = state?.selected ?? state?.expanded ?? state?.checked;
  return (
    <IconActivation.Provider value={reduced ? false : active === undefined ? pulse : active === true}>
      <Pressable
        accessibilityRole="button"
        {...props}
        style={(state) => [
          typeof props.style === "function" ? props.style(state) : props.style,
          state.pressed && { opacity: 0.76 },
        ]}
        onPress={
          onPress
            ? (event) => {
                if (animate ?? (state?.expanded !== undefined || state?.selected !== undefined))
                  transition();
                if (!reduced && active === undefined) setPulse((n) => n + 1);
                onPress(event);
              }
            : undefined
        }
      />
    </IconActivation.Provider>
  );
};

export const CustomInput = ({
  style,
  as: Input = TextInput,
  ...props
}: TextInputProps & {
  as?: ComponentType<TextInputProps>;
}) => {
  const { colors, mode } = useTheme();
  const styles = useStyles();
  return (
    <Input
      keyboardAppearance={mode}
      selectionColor={colors.accent}
      cursorColor={colors.accent}
      placeholderTextColor={colors.secondaryText}
      {...props}
      style={[styles.input, style]}
    />
  );
};

export const ScreenBody = ({
  children,
  tabbed = false,
  scrollRef,
}: {
  children: ReactNode;
  tabbed?: boolean;
  scrollRef?: React.Ref<ScrollView>;
}) => {
  const styles = useStyles();
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={styles.screen}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[
          styles.content,
          {
            paddingBottom: Constants.SCREEN_PADDING + (tabbed ? 0 : bottom),
          },
        ]}
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </View>
  );
};

export const Section = ({ title, children }: { title: string; children: ReactNode }) => {
  const styles = useStyles();
  return (
    <View style={styles.section}>
      <CustomText accessibilityRole="header" style={styles.heading}>
        {title}
      </CustomText>
      {children}
    </View>
  );
};

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    text: { color: colors.text, fontSize: 16 },
    screen: { flex: 1, backgroundColor: colors.background },
    content: { padding: Constants.SCREEN_PADDING, gap: Constants.SECTION_GAP },
    section: { gap: 10 },
    heading: {
      color: colors.text,
      fontWeight: Constants.Fonts.SEMIBOLD,
      fontSize: 28,
      letterSpacing: -0.5,
    },
    input: {
      backgroundColor: colors.background,
      borderRadius: Constants.CONTROL_RADIUS,
      color: colors.text,
      fontSize: 17,
      minHeight: Constants.CONTROL_HEIGHT,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
  }),
);
