import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const Cloche = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Part y={-2.2} angle={-6} pivotX={5} pivotY={16}>
        <Path d="M3 16a9 9 0 0 1 18 0ZM12 7V4m-2 0h4M7 13l2-2" />
      </Part>
      <Path d="M2 20h20" />
    </Svg>
  );
};
