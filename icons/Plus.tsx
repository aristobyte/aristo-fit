import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const Plus = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Part angle={22} scale={1.12} peak={0.5}>
        <Path d="M5 12h14M12 5v14" />
      </Part>
    </Svg>
  );
};
