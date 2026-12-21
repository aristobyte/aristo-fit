import { useLayoutEffect, useRef } from "react";
import Animated, { Easing, useAnimatedProps, useSharedValue, withTiming } from "react-native-reanimated";
import Svg, { Path } from "react-native-svg";
import type { IconPropsType } from "./types";
import { disclosurePath } from "./motion";

const AnimatedPath = Animated.createAnimatedComponent(Path);

type Props = IconPropsType & {
  expanded: boolean;
  reduced: boolean;
  variant: "arrow" | "calendar" | "plus";
};

export const Disclosure = ({ expanded, reduced, variant, size, color }: Props) => {
  const target = expanded ? 1 : 0;
  const progress = useSharedValue(target);
  const previous = useRef(target);
  useLayoutEffect(() => {
    if (reduced) progress.value = target;
    else if (target !== previous.current) {
      progress.value = withTiming(target, {
        duration: expanded ? 300 : 250,
        easing: Easing.inOut(Easing.cubic),
      });
    }
    previous.current = target;
  }, [target, expanded, reduced, progress]);
  const animatedProps = useAnimatedProps(() => ({ d: disclosurePath(variant, progress.value) }));
  return (
    <Svg
      accessible={false}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {variant === "plus" && <Path d="M5 12h14" />}
      <AnimatedPath animatedProps={animatedProps} />
    </Svg>
  );
};
