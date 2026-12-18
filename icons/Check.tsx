import { type IconPropsType } from "./types";
import Svg, { Path } from "react-native-svg";

export const Check = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Path d="m5 12 4 4L19 6" />
    </Svg>
  );
};
