import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const Settings = ({ size = 24, color = "currentColor" }: IconPropsType) => {
  return (
    <Svg
      pace="expressive"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Part x={-1.6}>
        <Path d="M10 5H3M14 3v4M21 5h-7" />
      </Part>
      <Part x={1.6} delay={0.12}>
        <Path d="M21 12h-9M8 10v4M8 12H3" />
      </Part>
      <Part x={-1.6} delay={0.24}>
        <Path d="M12 19H3M16 17v4M21 19h-5" />
      </Part>
    </Svg>
  );
};
