import { type IconPropsType } from "./types";
import Svg, { Path } from "react-native-svg";

export const Sandwich = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Path d="m2 10 10-7 10 7-10 5Zm0 4 10 5 10-5M2 18l10 5 10-5M9 10l1-1m4-1 1 1" />
    </Svg>
  );
};
