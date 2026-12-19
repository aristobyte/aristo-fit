import { type IconPropsType } from "./types";
import Svg, { Path } from "react-native-svg";

export const Search = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Path d="M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6" />
    </Svg>
  );
};
