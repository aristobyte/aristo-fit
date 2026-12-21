import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const Scale = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Path d="M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3ZM7 8q5-4 10 0l-2 4H9Z" />
      <Part angle={-46} pivotX={12} pivotY={12}>
        <Path d="M12 12l1-3" />
      </Part>
    </Svg>
  );
};
