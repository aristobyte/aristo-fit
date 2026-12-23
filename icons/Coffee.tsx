import type { IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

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
      <Part angle={-5} pivotX={10} pivotY={18} y={-0.5}>
        <Path d="M3 8h14v5a7 7 0 0 1-14 0V8Zm14 1h2a3 3 0 0 1 0 6h-2" />
      </Part>
      <Path d="M3 22h15" />
      <Part y={-1.6} scale={0.85} pivotY={5}>
        <Path d="M7 2v3" />
      </Part>
      <Part y={-1.4} delay={0.12} scale={0.85} pivotY={5}>
        <Path d="M12 2v3" />
      </Part>
    </Svg>
  );
}
