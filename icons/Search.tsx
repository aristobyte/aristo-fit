import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const Search = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Part x={1.6} y={-1.4} scale={0.94}>
        <Path d="M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6" />
      </Part>
    </Svg>
  );
};
