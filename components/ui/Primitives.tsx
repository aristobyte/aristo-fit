import { StatusBar } from "expo-status-bar";
import type { ReactNode } from "react";
import {
  Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type PressableProps, type TextInputProps, type TextProps,
} from "react-native";

import { BOTTOM_NAVIGATION_HEIGHT, Colors } from "@/config";

export function CustomText({ style, ...props }: TextProps) {
  return <Text {...props} style={[styles.text, style]} />;
}

export function CustomPressable(props: PressableProps) {
  return <Pressable accessibilityRole="button" {...props} />;
}

export function CustomInput({ style, ...props }: TextInputProps) {
  return <TextInput placeholderTextColor={Colors.GREY} {...props} style={[styles.input, style]} />;
}

export function ScreenBody({ children, tabbed = false }: { children: ReactNode; tabbed?: boolean }) {
  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={[styles.content, tabbed && styles.tabbed]}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </View>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <CustomText accessibilityRole="header" style={styles.heading}>{title}</CustomText>
      {children}
    </View>
  );
}

export function Card({ children }: { children: ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

const styles = StyleSheet.create({
  text: { color: Colors.WHITE, fontSize: 16 },
  screen: { flex: 1, backgroundColor: Colors.PRIMARY },
  content: { padding: 20, gap: 24 },
  tabbed: { paddingBottom: BOTTOM_NAVIGATION_HEIGHT + 20 },
  section: { gap: 10 },
  heading: {
    color: Colors.WHITE,
    fontFamily: "SF-Semibold",
    fontSize: 28,
    letterSpacing: -0.5,
  },
  card: { backgroundColor: Colors.PRIMARY_BRIGHT, borderRadius: 8, padding: 18, gap: 12 },
  input: {
    backgroundColor: Colors.PRIMARY,
    borderRadius: 8,
    color: Colors.WHITE,
    fontSize: 17,
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
});
