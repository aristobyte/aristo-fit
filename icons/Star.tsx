import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const Star = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Part angle={13} scale={1.04} peak={0.36}>
        <Path d="m12 2 3 6.5 7 1-5 5 1.2 7-6.2-3.4-6.2 3.4 1.2-7-5-5 7-1Z" />
      </Part>
    </Svg>
  );
};
