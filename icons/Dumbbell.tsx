import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const Dumbbell = ({ size = 24, color = "currentColor" }: IconPropsType) => {
  return (
    <Svg
      pace="expressive"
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
      <Part angle={-5} scale={0.92} y={-1.1} x={0.6} peak={0.48}>
        <Path d="m8 16 8-8M2 14l8 8M5 11l8 8M11 5l8 8M14 2l8 8M2 18l4 4M18 2l4 4" />
      </Part>
    </Svg>
  );
};
