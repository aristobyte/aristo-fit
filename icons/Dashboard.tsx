import { type IconPropsType } from "./types";
import Svg, { Part, Rect } from "./Vector";

export const Dashboard = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Part y={-1} scale={1.08} pivotX={6.5} pivotY={7.5}>
        <Rect width="7" height="9" x="3" y="3" rx="1" />
      </Part>
      <Part y={-1} scale={1.08} pivotX={17.5} pivotY={5.5} delay={0.1}>
        <Rect width="7" height="5" x="14" y="3" rx="1" />
      </Part>
      <Part y={-1.6} scale={1.08} pivotX={17.5} pivotY={16.5} delay={0.2}>
        <Rect width="7" height="9" x="14" y="12" rx="1" />
      </Part>
      <Part y={-1.6} scale={1.08} pivotX={6.5} pivotY={18.5} delay={0.3}>
        <Rect width="7" height="5" x="3" y="16" rx="1" />
      </Part>
    </Svg>
  );
};
