import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const Flag = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Part angle={-9} pivotY={13}>
        <Path d="M12 13V2l8 4-8 4" />
      </Part>
      <Path d="M20.561 10.222a9 9 0 1 1-12.55-5.29" />
      <Path d="M8.002 9.997a5 5 0 1 0 8.9 2.02" />
    </Svg>
  );
};
