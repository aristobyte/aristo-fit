import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const Check = ({ size = 24, color = "currentColor" }: IconPropsType) => {
  return (
    <Svg
      pace="quick"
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
      <Part scale={1.17} angle={-6} pivotY={11}>
        <Path d="m5 12 4 4L19 6" />
      </Part>
    </Svg>
  );
};
