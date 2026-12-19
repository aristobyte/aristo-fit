import { type IconPropsType } from "./types";
import Svg, { Path } from "react-native-svg";

export const Cloche = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Path d="M3 16a9 9 0 0 1 18 0ZM2 20h20M12 7V4m-2 0h4M7 13l2-2" />
    </Svg>
  );
};
