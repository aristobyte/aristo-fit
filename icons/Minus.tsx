import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const Minus = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Part scale={0.7}>
        <Path d="M5 12h14" />
      </Part>
    </Svg>
  );
};
