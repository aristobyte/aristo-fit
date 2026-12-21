import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const Cup = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Path d="M5 8h14l-2 14H7ZM4 8h16" />
      <Part angle={9} y={-1.4} pivotY={13}>
        <Path d="M6 13h12" />
      </Part>
      <Part angle={-14} pivotY={8} delay={0.08}>
        <Path d="M12 8l2-5 5-1" />
      </Part>
    </Svg>
  );
};
