import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const Salad = ({ size = 24, color = "currentColor" }: IconPropsType) => {
  return (
    <Svg
      pace="expressive"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Part angle={12} pivotY={12} y={-1}>
        <Path d="M19.496 12a2.5 2.5 0 0 0 .399-2.214A2 2 0 0 0 20.32 6.5 2 2 0 0 0 19 3a2 2 0 0 0-1.5.68 2 2 0 0 0-3.287.424 2.5 2.5 0 0 0-3.189 2.06A3 3 0 0 0 12 12l4-4" />
      </Part>
      <Path d="M4 12a1 1 0 0 0-.99 1.133A9 9 0 0 0 12 21a9 9 0 0 0 8.99-7.867A1 1 0 0 0 20 12z" />
      <Path d="M7 21h10" />
      <Part angle={-15} pivotX={8} delay={0.16}>
        <Path d="M9.85 6.907A3.5 3.5 0 0 0 5.05 12" />
      </Part>
    </Svg>
  );
};
