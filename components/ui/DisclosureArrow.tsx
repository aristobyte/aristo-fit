import { useEffect } from "react";
import { Animated, useAnimatedValue } from "react-native";
import { useReducedMotion } from "@/context";
import { Icons } from "@/icons";
import { useTheme } from "@/hooks";

export const DisclosureArrow = ({ expanded }: { expanded: boolean }) => {
  const progress = useAnimatedValue(expanded ? 1 : 0);
  const reduced = useReducedMotion();
  const { colors } = useTheme();
  useEffect(() => {
    const toValue = expanded ? 1 : 0;
    if (reduced) {
      progress.setValue(toValue);
      return;
    }
    const animation = Animated.timing(progress, { toValue, duration: 200, useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [progress, expanded, reduced]);
  return (
    <Animated.View
      style={{
        transform: [
          { rotate: progress.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "90deg"] }) },
        ],
      }}
    >
      <Icons.ArrowRight color={expanded ? colors.accent : colors.secondaryText} size={20} />
    </Animated.View>
  );
};
