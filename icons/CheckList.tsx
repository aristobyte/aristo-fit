import { type IconPropsType } from "./types";
import Svg, { Path } from "react-native-svg";

export const CheckList = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Path d="M10 6h11M10 12h11M10 18h11M2 6l2 2 3-4M2 12l2 2 3-4M2 18l2 2 3-4" />
    </Svg>
  );
};
