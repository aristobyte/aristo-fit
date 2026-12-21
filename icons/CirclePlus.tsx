import { type IconPropsType } from "./types";
import Svg, { Part, Circle, Path } from "./Vector";

export const CirclePlus = ({ size = 24, color = "currentColor" }: IconPropsType) => {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Circle cx="12" cy="12" r="10" />
      <Part angle={22} scale={1.28} peak={0.5}>
        <Path d="M8 12h8" />
        <Path d="M12 8v8" />
      </Part>
    </Svg>
  );
};
