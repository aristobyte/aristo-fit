import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const Moon = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Path d="M20.5 15A9 9 0 0 1 9 3.5 9 9 0 1 0 20.5 15Z" />
      <Part angle={45} pivotX={17} pivotY={6} scale={1.3}>
        <Path d="M17 3v6m-3-3h6" />
      </Part>
    </Svg>
  );
};
