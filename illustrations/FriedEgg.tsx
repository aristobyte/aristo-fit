import Svg, { Path } from "react-native-svg";
import { Constants } from "@/constants";

export const FriedEgg = () => (
  <Svg accessible={false} width={30} height={30} viewBox="0 0 40 40">
    <Path
      fill={Constants.Colors.AMBER}
      d="M18 5C8 5 7 11 5 17S0 29 6 34s15 1 21-1 12-6 10-13S28 5 18 5Z"
    />
    <Path
      fill={Constants.Colors.WHITE}
      d="M18 3C8 3 7 9 5 15S0 27 6 32s15 1 21-1 12-6 10-13S28 3 18 3Z"
    />
    <Path fill={Constants.Colors.TANGERINE} d="M28 19a9 9 0 1 1-18 0 9 9 0 1 1 18 0" />
    <Path fill={Constants.Colors.GOLD} d="M27 18a8 8 0 1 1-16 0 8 8 0 1 1 16 0" />
    <Path fill={Constants.Colors.WHITE} d="M13 18q0-5 5-6l1 2q-3 1-4 4Z" />
  </Svg>
);
