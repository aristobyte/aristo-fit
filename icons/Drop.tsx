import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const Drop = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Part y={-0.9} scale={0.93} pivotY={17} peak={0.47}>
        <Path d="M12 2C10 6 5 10 5 14a7 7 0 0 0 14 0c0-4-5-8-7-12ZM9 14a3 3 0 0 0 3 3" />
      </Part>
    </Svg>
  );
};
