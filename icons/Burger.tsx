import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const Burger = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Part x={2} delay={0}>
        <Path d="M4 5h16" />
      </Part>
      <Part x={-2} delay={0.1}>
        <Path d="M4 12h16" />
      </Part>
      <Part x={2} delay={0.2}>
        <Path d="M4 19h16" />
      </Part>
    </Svg>
  );
};
