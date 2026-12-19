import Svg, { Path } from "react-native-svg";
import { Constants } from "@/constants";

export const Apple = () => (
  <Svg accessible={false} width={30} height={30} viewBox="0 0 40 40">
    <Path fill={Constants.Colors.CHARCOAL} d="M19 15Q21 9 15 4l3-2q5 5 4 13Z" />
    <Path fill={Constants.Colors.MINT} d="M21 11Q21 2 32 3q-1 9-11 8Z" />
    <Path
      fill={Constants.Colors.CRIMSON}
      d="M20 13C3 3 0 24 11 35c4 4 6 0 9 0s6 4 10-1C40 20 34 5 20 13Z"
    />
    <Path fill={Constants.Colors.FLAME} d="M20 13C3 4 1 23 11 34c5 4 13-9 9-21Z" />
    <Path fill={Constants.Colors.WHITE} d="M9 22q-1-6 5-7l1 2q-4 1-4 5Z" />
  </Svg>
);
