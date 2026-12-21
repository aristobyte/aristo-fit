import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const Mail = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Path d="M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" />
      <Part y={-2} scale={0.89} pivotY={7}>
        <Path d="M3 7l9 7 9-7" />
      </Part>
    </Svg>
  );
};
