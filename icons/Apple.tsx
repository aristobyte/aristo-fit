import { type IconPropsType } from "./types";
import Svg, { Part, Path } from "./Vector";

export const Apple = ({ size = 24, color = "currentColor" }: IconPropsType) => {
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
      <Path d="M12 8C1 2 2 17 7 21c2 2 4 0 5 0s3 2 5 0C22 17 23 2 12 8Z" />
      <Part angle={23} pivotY={8}>
        <Path d="M12 8Q12 2 18 2q-1 5-6 6Z" />
      </Part>
    </Svg>
  );
};
