import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const Book = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Part angle={-6} scale={0.94} y={-1.2}>
        <Path d="M12 6Q6 3 2 5v14q4-2 10 1 6-3 10-1V5q-4-2-10 1v14" />
      </Part>
    </Svg>
  );
};
