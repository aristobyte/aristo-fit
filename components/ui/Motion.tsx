import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Animated, Easing, useAnimatedValue, View, type StyleProp, type ViewStyle } from "react-native";
import Reanimated, { FadeInDown, FadeOutDown, LinearTransition } from "react-native-reanimated";
import { useReducedMotion } from "@/context";

export const Reveal = ({ open, children }: { open: boolean; children: ReactNode }) => {
  const reduced = useReducedMotion();
  const progress = useAnimatedValue(open ? 1 : 0);
  const [height, measure] = useState(0);
  const [mounted, mount] = useState(open);
  useLayoutEffect(() => {
    if (reduced) {
      progress.setValue(open ? 1 : 0);
      mount(open);
      return;
    }
    if (open) mount(true);
    if (!height || (!open && !mounted)) {
      if (!open) mount(false);
      return;
    }
    const animation = Animated.timing(progress, {
      toValue: open ? 1 : 0,
      duration: open ? 320 : 210,
      easing: open ? Easing.out(Easing.cubic) : Easing.inOut(Easing.quad),
      useNativeDriver: false,
    });
    animation.start(({ finished }) => {
      if (finished && !open) mount(false);
    });
    return () => animation.stop();
  }, [height, mounted, open, progress, reduced]);
  if (reduced) return open ? <View style={{ gap: 12 }}>{children}</View> : null;
  if (!mounted && !open) return null;
  return (
    <Animated.View
      pointerEvents={open ? "auto" : "none"}
      accessibilityElementsHidden={!open}
      importantForAccessibility={open ? "auto" : "no-hide-descendants"}
      style={{ overflow: "hidden", height: Animated.multiply(progress, height), marginTop: -12 }}
    >
      <Animated.View
        onLayout={(e) => measure(e.nativeEvent.layout.height)}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          paddingTop: 12,
          gap: 12,
          opacity: progress.interpolate({ inputRange: [0, 0.2, 1], outputRange: [0, 0, 1] }),
          transform: [
            { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [-9, 0] }) },
          ],
        }}
      >
        {children}
      </Animated.View>
    </Animated.View>
  );
};

export const FilterResults = ({
  criteria,
  children,
  style,
  initial = false,
}: {
  criteria: readonly unknown[];
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  initial?: boolean;
}) => {
  const reduced = useReducedMotion();
  const key = JSON.stringify(criteria);
  const previous = useRef(initial ? undefined : key);
  const progress = useAnimatedValue(initial && !reduced ? 0 : 1);
  useLayoutEffect(() => {
    if (reduced || previous.current === key) {
      previous.current = key;
      progress.setValue(1);
      return;
    }
    previous.current = key;
    progress.setValue(0);
    const animation = Animated.timing(progress, { toValue: 1, duration: 230, easing: Easing.out(Easing.cubic), useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [key, reduced, progress]);
  return (
    <Animated.View
      style={[
        { gap: 10 },
        style,
        !reduced && {
          opacity: progress.interpolate({ inputRange: [0, 1], outputRange: [0.66, 1] }),
          transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
};

const enter = FadeInDown.duration(220);
const exit = FadeOutDown.duration(160);
const layout = LinearTransition.duration(240);

/** Animate local list changes without remounting surviving rows. */
export function MotionItem({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const reduced = useReducedMotion();
  return (
    <Reanimated.View
      style={style}
      entering={reduced ? undefined : enter}
      exiting={reduced ? undefined : exit}
      layout={reduced ? undefined : layout}
    >
      {children}
    </Reanimated.View>
  );
}

export function MotionFill({ progress, style }: { progress: number; style?: StyleProp<ViewStyle> }) {
  const reduced = useReducedMotion();
  const ratio = Math.max(0, Math.min(1, progress));
  const value = useAnimatedValue(reduced ? ratio : 0);
  useLayoutEffect(() => {
    if (reduced) {
      value.setValue(ratio);
      return;
    }
    const animation = Animated.timing(value, {
      toValue: ratio,
      duration: 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [ratio, reduced, value]);

  return <Animated.View style={[style, { width: reduced ? `${ratio * 100}%` : value.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] }) }]} />;
}
