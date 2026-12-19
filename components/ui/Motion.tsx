import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Animated, Easing, useAnimatedValue, View } from "react-native";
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
      duration: open ? 300 : 220,
      easing: Easing.inOut(Easing.cubic),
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
            { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [-12, 0] }) },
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
}: {
  criteria: readonly unknown[];
  children: ReactNode;
}) => {
  const reduced = useReducedMotion();
  const key = JSON.stringify(criteria);
  const previous = useRef(key);
  const progress = useAnimatedValue(1);
  useLayoutEffect(() => {
    if (reduced || previous.current === key) {
      progress.setValue(1);
      return;
    }
    previous.current = key;
    progress.setValue(0);
    const animation = Animated.timing(progress, { toValue: 1, duration: 200, useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [key, reduced, progress]);
  return (
    <Animated.View
      style={{
        gap: 10,
        opacity: progress.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }),
        transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [7, 0] }) }],
      }}
    >
      {children}
    </Animated.View>
  );
};
