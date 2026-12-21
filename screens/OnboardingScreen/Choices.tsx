import type { Field, DailyTargets } from "@/types";
import { useReducedMotion } from "@/context";
import { Icons } from "@/icons";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Animated, Easing, FlatList, Modal, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CustomPressable, CustomText } from "@/components";
import { Constants, ContentService } from "@/services";
import { useTheme, useContent, useTranslation } from "@/hooks";
import { useStyles } from "./styles";

export const Radio = ({
  label,
  selected,
  onPress,
  children,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  children?: ReactNode;
}) => {
  const styles = useStyles();
  return (
    <CustomPressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.choice,
        !!children && styles.goal,
        selected && styles.selected,
        pressed && styles.pressed,
      ]}
    >
      {children ?? <CustomText style={styles.flex}>{label}</CustomText>}
      <View style={[styles.radio, selected && styles.activeRadio]}>
        {selected && <View style={styles.center} />}
      </View>
    </CustomPressable>
  );
};

export const ChoiceField = ({
  field,
  value,
  change,
}: {
  field: Field;
  value?: string;
  change: (choice?: string) => void;
}) => {
  const { colors } = useTheme();
  const styles = useStyles();
  const [open, setOpen] = useState(false);
  const content = useContent();
  const t = useTranslation();
  const label = t(field.label);
  const format = (option: string) =>
    field.unit && ["units.calories", "units.millilitres", "units.grams"].includes(field.unit)
      ? content.quantity(
          Number(option),
          field.unit === "units.millilitres" ? "water" : (field.key as keyof DailyTargets),
        )
      : ContentService.option(content, field, option);
  if (field.radio)
    return (
      <View style={styles.group} accessibilityRole="radiogroup">
        <CustomText style={styles.title}>{label}</CustomText>
        {field.options.map((option) => (
          <Radio
            key={option}
            selected={option === value}
            label={format(option)}
            onPress={() => change(option === value ? undefined : option)}
          />
        ))}
      </View>
    );
  const options = ["", ...field.options];
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: value ? format(value) : content.onboarding.select }}
        onPress={() => setOpen(true)}
        style={styles.choice}
      >
        <CustomText style={styles.flex}>{label}</CustomText>
        <CustomText style={value ? styles.title : styles.detail}>
          {value ? format(value) : content.onboarding.select}
        </CustomText>
        <Icons.ChevronDown size={16} color={colors.secondaryText} />
      </Pressable>
      {open && (
        <PickerSheet onDismiss={() => setOpen(false)}>
          {(close) => (
            <>
              <View style={styles.bar}>
                <CustomText style={styles.title}>{label}</CustomText>
                <Pressable onPress={close} accessibilityRole="button" style={styles.skip}>
                  <CustomText>{content.common.cancel}</CustomText>
                </Pressable>
              </View>
              <FlatList
                data={options}
                keyExtractor={(option) => option || "empty"}
                initialScrollIndex={Math.max(
                  0,
                  options.indexOf(value ?? "") - Constants.PICKER_ROWS_ABOVE_SELECTION,
                )}
                getItemLayout={(_, index) => ({
                  length: Constants.PICKER_ROW_HEIGHT,
                  offset: index * Constants.PICKER_ROW_HEIGHT,
                  index,
                })}
                renderItem={({ item }) => (
                  <Pressable
                    style={styles.option}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: (value ?? "") === item }}
                    onPress={() => {
                      change(item || undefined);
                      close();
                    }}
                  >
                    <CustomText>{item ? format(item) : content.onboarding.blank}</CustomText>
                    {(value ?? "") === item && <Icons.Check size={18} color={colors.accent} />}
                  </Pressable>
                )}
              />
            </>
          )}
        </PickerSheet>
      )}
    </>
  );
};

const PickerSheet = ({
  children,
  onDismiss,
}: {
  children: (close: () => void) => ReactNode;
  onDismiss: () => void;
}) => {
  const styles = useStyles();
  const { onboarding } = useContent();
  const { bottom } = useSafeAreaInsets();
  const [height, setHeight] = useState(0);
  const progress = useRef(new Animated.Value(0)).current;
  const closing = useRef(false);
  const reduced = useReducedMotion();
  const measured = height > 0;

  useEffect(() => {
    if (!measured || closing.current) return;
    if (reduced) {
      progress.setValue(1);
      return;
    }
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: Constants.PICKER_OPEN_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [measured, progress, reduced]);

  const close = () => {
    if (closing.current) return;
    closing.current = true;
    if (reduced) {
      onDismiss();
      return;
    }
    Animated.timing(progress, {
      toValue: 0,
      duration: Constants.PICKER_CLOSE_MS,
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) onDismiss();
    });
  };

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [height, 0] });
  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent animationType="none" onRequestClose={close}>
      <View style={styles.overlay}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, { opacity: progress }]}>
          <Pressable style={styles.flex} onPress={close} accessibilityLabel={onboarding.dismiss} />
        </Animated.View>
        <Animated.View
          onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
          style={[
            styles.picker,
            {
              paddingBottom: bottom + Constants.PICKER_VERTICAL_PADDING,
              opacity: measured ? 1 : 0,
              transform: [{ translateY }],
            },
          ]}
        >
          {children(close)}
        </Animated.View>
      </View>
    </Modal>
  );
};
