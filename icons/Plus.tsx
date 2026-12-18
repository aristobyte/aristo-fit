import { type IconPropsType } from "./types";
import Svg, { Path } from "react-native-svg";

export const Plus = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Path d="M5 12h14M12 5v14" />
    </Svg>
  );
};
