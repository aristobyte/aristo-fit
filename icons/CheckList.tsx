import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const CheckList = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Path d="M10 6h11M10 12h11M10 18h11" />
      <Part scale={1.32} pivotX={4.5} pivotY={6} delay={0}>
        <Path d="M2 6l2 2 3-4" />
      </Part>
      <Part scale={1.32} pivotX={4.5} pivotY={12} delay={0.15}>
        <Path d="M2 12l2 2 3-4" />
      </Part>
      <Part scale={1.32} pivotX={4.5} pivotY={18} delay={0.3}>
        <Path d="M2 18l2 2 3-4" />
      </Part>
    </Svg>
  );
};
