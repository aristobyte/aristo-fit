import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const Help = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Path d="M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Z" />
      <Part angle={15} pivotY={16}>
        <Path d="M9 9a3 3 0 1 1 4 3q-1 0-1 2m0 3h.01" />
      </Part>
    </Svg>
  );
};
