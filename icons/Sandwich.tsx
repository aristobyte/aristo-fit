import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const Sandwich = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Part y={-1.8}>
        <Path d="m2 10 10-7 10 7-10 5ZM9 10l1-1m4-1 1 1" />
      </Part>
      <Part y={-1} delay={0.12}>
        <Path d="M2 14l10 5 10-5" />
      </Part>
      <Path d="M2 18l10 5 10-5" />
    </Svg>
  );
};
