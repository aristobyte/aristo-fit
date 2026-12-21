import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const Sunrise = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Path d="M2 17h20M6 21h12" />
      <Part y={-1.8}>
        <Path d="M6 17a6 6 0 0 1 12 0" />
      </Part>
      <Part y={-1.2} delay={0.16}>
        <Path d="M12 3v4M4 7l2 2m14-2-2 2M2 12l1 .5m19-.5-1 .5" />
      </Part>
    </Svg>
  );
};
