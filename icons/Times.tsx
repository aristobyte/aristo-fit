import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const Times = ({ size = 24, color = "currentColor" }: IconPropsType) => {
  return (
    <Svg
      pace="quick"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Part angle={-22} scale={0.9}>
        <Path d="M18 6 6 18" />
        <Path d="m6 6 12 12" />
      </Part>
    </Svg>
  );
};
