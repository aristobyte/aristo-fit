import { type IconPropsType } from "./types";
import Svg, { Path } from "react-native-svg";

export const Scale = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Path d="M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3ZM7 8q5-4 10 0l-2 4H9Zm5 4 1-3" />
    </Svg>
  );
};
