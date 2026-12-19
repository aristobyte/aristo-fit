import { type IconPropsType } from "./types";
import Svg, { Path } from "react-native-svg";

export const Sunrise = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Path d="M2 17h20M6 21h12M6 17a6 6 0 0 1 12 0M12 3v4M4 7l2 2m14-2-2 2M2 12l1 .5m19-.5-1 .5" />
    </Svg>
  );
};
