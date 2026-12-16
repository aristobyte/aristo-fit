import { type IconPropsType } from "./types";
import Svg, { Circle, Path } from "react-native-svg";

export function CirclePlus({
  size = 24,
  color = "currentColor",
}: IconPropsType) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Circle cx="12" cy="12" r="10" />
      <Path d="M8 12h8" />
      <Path d="M12 8v8" />
    </Svg>
  );
}
