import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const Egg = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Part angle={-13} pivotY={18} scale={0.96}>
        <Path d="M20 14a8 8 0 1 1-16 0C4 9 9 2 12 2s8 7 8 12Zm-12 0q0 3 3 4" />
      </Part>
    </Svg>
  );
};
