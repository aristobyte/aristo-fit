import { type IconPropsType } from "./types";
import Svg, { Path } from "react-native-svg";

export const Heart = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Path d="M12 21 3 12C-2 5 7 0 12 6c5-6 14-1 9 6Z" />
    </Svg>
  );
};
