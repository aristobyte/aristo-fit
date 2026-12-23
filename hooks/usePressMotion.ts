import { useEffect } from "react";
import { Animated, useAnimatedValue } from "react-native";
import { useReducedMotion } from "@/context";

export function usePressMotion(disabled = false) {
  const reduced = useReducedMotion();
  const scale = useAnimatedValue(1);

  useEffect(() => {
    if (reduced || disabled) {
      scale.stopAnimation();
      scale.setValue(1);
    }
    return () => scale.stopAnimation();
  }, [disabled, reduced, scale]);

  function press(down: boolean) {
    if (disabled || reduced) return;
    scale.stopAnimation();
    Animated.spring(scale, {
      toValue: down ? 0.955 : 1,
      stiffness: down ? 440 : 300,
      damping: down ? 30 : 19,
      mass: 0.65,
      useNativeDriver: true,
    }).start();
  }

  return { scale, press, reduced };
}
