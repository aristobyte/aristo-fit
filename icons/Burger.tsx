import { type IconPropsType } from "./types";
import Svg, { Path } from "react-native-svg";

export function Burger({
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
      <Path d="M4 5h16" />
      <Path d="M4 12h16" />
      <Path d="M4 19h16" />
    </Svg>
  );
}
