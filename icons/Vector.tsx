import { createContext, useContext, useLayoutEffect } from "react";
import { Animated, useAnimatedValue } from "react-native";
import {
  Path as Line,
  Rect as Box,
  Circle as Ring,
  type PathProps,
  type RectProps,
  type CircleProps,
} from "react-native-svg";
export { default } from "react-native-svg";
export const IconActivation = createContext<boolean | number>(false);
const DrawPath = Animated.createAnimatedComponent(Line);
const DrawRect = Animated.createAnimatedComponent(Box);
const DrawCircle = Animated.createAnimatedComponent(Ring);
const useStroke = () => {
  const pulse = useContext(IconActivation);
  const offset = useAnimatedValue(96);
  useLayoutEffect(() => {
    offset.setValue(96);
    const animation = Animated.timing(offset, { toValue: 0, duration: 390, useNativeDriver: false });
    animation.start();
    return () => animation.stop();
  }, [offset, pulse]);
  return { strokeDasharray: [96, 96], strokeDashoffset: offset };
};
const InkPath = (props: PathProps) => <DrawPath {...props} {...useStroke()} />;
const InkRect = (props: RectProps) => <DrawRect {...props} {...useStroke()} />;
const InkCircle = (props: CircleProps) => <DrawCircle {...props} {...useStroke()} />;
export const Path = (props: PathProps) =>
  useContext(IconActivation) ? <InkPath {...props} /> : <Line {...props} />;
export const Rect = (props: RectProps) =>
  useContext(IconActivation) ? <InkRect {...props} /> : <Box {...props} />;
export const Circle = (props: CircleProps) =>
  useContext(IconActivation) ? <InkCircle {...props} /> : <Ring {...props} />;
