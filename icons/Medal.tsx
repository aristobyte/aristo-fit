import { type IconPropsType } from "./types";
import Svg, { Part, Circle, Path } from "./Vector";

export const Medal = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Path d="M7.21 15 2.66 7.14a2 2 0 0 1 .13-2.2L4.4 2.8A2 2 0 0 1 6 2h12a2 2 0 0 1 1.6.8l1.6 2.14a2 2 0 0 1 .14 2.2L16.79 15" />
      <Path d="M11 12 5.12 2.2" />
      <Path d="m13 12 5.88-9.8" />
      <Path d="M8 7h8" />
      <Part angle={14} pivotY={9} y={-0.5}>
        <Circle cx="12" cy="17" r="5" />
        <Path d="M12 18v-2h-.5" />
      </Part>
    </Svg>
  );
};
