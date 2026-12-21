import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const CalendarCheck = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Path d="M6 5h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3ZM8 3v4m8-4v4M3 10h18" />
      <Part scale={1.32} angle={-8} pivotY={15}>
        <Path d="M9 15l2 2 4-4" />
      </Part>
    </Svg>
  );
};
