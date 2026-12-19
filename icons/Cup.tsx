import { type IconPropsType } from "./types";
import Svg, { Path } from "react-native-svg";

export const Cup = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Path d="M5 8h14l-2 14H7ZM4 8h16M6 13h12M12 8l2-5 5-1" />
    </Svg>
  );
};
