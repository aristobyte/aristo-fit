import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const ChevronDown = ({ size = 24, color = "currentColor" }: IconPropsType) => {
  return (
    <Svg
      pace="quick"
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
      <Part y={2.4}>
        <Path d="m6 9 6 6 6-6" />
      </Part>
    </Svg>
  );
};
