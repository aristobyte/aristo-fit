import { type IconPropsType } from "./types";
import Svg, { Part, Circle, Path } from "./Vector";

export const User = ({ size = 24, color = "currentColor" }: IconPropsType) => {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Part y={1.8} scale={0.94} pivotY={8}>
        <Circle cx="12" cy="8" r="5" />
      </Part>
      <Path d="M20 21a8 8 0 0 0-16 0" />
    </Svg>
  );
};
