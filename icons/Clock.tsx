import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const Clock = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Path d="M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Z" />
      <Part angle={40} peak={0.48}>
        <Path d="M12 7v5l3 2" />
      </Part>
    </Svg>
  );
};
