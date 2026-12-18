import { useEffect, useRef, useState, type ReactNode } from "react";
import { Animated, Easing, FlatList, Modal, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CustomText } from "@/components/ui";
import type { Field } from "@/data/journey";
import { styles } from "./styles";

export function Radio({
  label,
  selected,
  onPress,
  children,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  children?: ReactNode;
}) {
  return (
    <Pressable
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
    </Pressable>
  );
}

export function ChoiceField({
  field,
  value,
  change,
}: {
  field: Field;
  value?: string;
  change: (choice?: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const format = (option: string) => (field.unit ? option + " " + field.unit : option);
  if (field.radio)
    return (
      <View style={styles.group} accessibilityRole="radiogroup">
        <CustomText style={styles.title}>{field.label}</CustomText>
        {field.options.map((option) => (
          <Radio
            key={option}
            selected={option === value}
            label={option}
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
        accessibilityLabel={field.label}
        accessibilityValue={{ text: value ? format(value) : "Select" }}
        onPress={() => setOpen(true)}
        style={styles.choice}
      >
        <CustomText style={styles.flex}>{field.label}</CustomText>
        <CustomText style={value ? styles.title : styles.detail}>
          {value ? format(value) : "Select"}
        </CustomText>
        <CustomText style={styles.detail}>⌄</CustomText>
      </Pressable>
      {open && (
        <PickerSheet onDismiss={() => setOpen(false)}>
          {(close) => (
            <>
              <View style={styles.bar}>
                <CustomText style={styles.title}>{field.label}</CustomText>
                <Pressable onPress={close} accessibilityRole="button" style={styles.skip}>
                  <CustomText>Cancel</CustomText>
                </Pressable>
              </View>
              <FlatList
                data={options}
                keyExtractor={(option) => option || "empty"}
                initialScrollIndex={Math.max(0, options.indexOf(value ?? "") - 2)}
                getItemLayout={(_, index) => ({ length: 52, offset: index * 52, index })}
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
                    <CustomText>{item ? format(item) : "Leave blank"}</CustomText>
                    {(value ?? "") === item && <CustomText style={styles.problem}>✓</CustomText>}
                  </Pressable>
                )}
              />
            </>
          )}
        </PickerSheet>
      )}
    </>
  );
}

function PickerSheet({
  children,
  onDismiss,
}: {
  children: (close: () => void) => ReactNode;
  onDismiss: () => void;
}) {
  const { bottom } = useSafeAreaInsets();
  const [height, setHeight] = useState(0);
  const progress = useRef(new Animated.Value(0)).current;
  const closing = useRef(false);
  const measured = height > 0;

  useEffect(() => {
    if (!measured || closing.current) return;
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 260,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [measured, progress]);

  function close() {
    if (closing.current) return;
    closing.current = true;
    Animated.timing(progress, {
      toValue: 0,
      duration: 200,
      easing: Easing.in(Easing.quad),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) onDismiss();
    });
  }

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [height, 0] });
  return (
    <Modal transparent animationType="none" onRequestClose={close}>
      <View style={styles.overlay}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, { opacity: progress }]}>
          <Pressable style={styles.flex} onPress={close} accessibilityLabel="Dismiss options" />
        </Animated.View>
        <Animated.View
          onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
          style={[
            styles.picker,
            { paddingBottom: bottom + 8, opacity: measured ? 1 : 0, transform: [{ translateY }] },
          ]}
        >
          {children(close)}
        </Animated.View>
      </View>
    </Modal>
  );
}
