import { type IconPropsType } from "./types";
import Svg, { Path } from "react-native-svg";

export const Dumbbell = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Path d="m8 16 8-8M2 14l8 8M5 11l8 8M11 5l8 8M14 2l8 8M2 18l4 4M18 2l4 4" />
    </Svg>
  );
};
