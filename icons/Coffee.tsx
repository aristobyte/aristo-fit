import type { IconPropsType } from "./types";
import Svg, { Path } from "./Vector";

export function Coffee({ size = 24, color = "currentColor" }: IconPropsType) {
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
      <Path d="M3 8h14v5a7 7 0 0 1-14 0V8Zm14 1h2a3 3 0 0 1 0 6h-2M3 22h15M7 2v3m5-3v3" />
    </Svg>
  );
}
