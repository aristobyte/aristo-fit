import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const Share = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Path d="M5 10H3v11h18V10h-2" />
      <Part y={-2.4} scale={0.84} pivotY={13}>
        <Path d="M12 15V2m-5 5 5-5 5 5" />
      </Part>
    </Svg>
  );
};
