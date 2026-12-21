import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const Trash = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Part angle={-7} pivotX={4} pivotY={6} y={-0.6}>
        <Path d="M3 6h18M9 6V3h6v3" />
      </Part>
      <Path d="M5 6l1 13a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-13M10 10v7m4-7v7" />
    </Svg>
  );
};
