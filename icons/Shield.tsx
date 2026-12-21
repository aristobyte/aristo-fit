import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const Shield = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Path d="M12 2 3 6c0 8 3 13 9 16 6-3 9-8 9-16Z" />
      <Part scale={1.24} angle={-7}>
        <Path d="M8 11l3 3 5-5" />
      </Part>
    </Svg>
  );
};
