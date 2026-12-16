import { type IconPropsType } from "./types";
import Svg, { Path } from "react-native-svg";

export function ArrowRight({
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
      <Path d="m9 18 6-6-6-6" />
    </Svg>
  );
}
