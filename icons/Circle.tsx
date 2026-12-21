import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const Circle = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Part scale={0.84}>
        <Path d="M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Z" />
      </Part>
    </Svg>
  );
};
