import Svg, { Path } from "react-native-svg";
import { Constants } from "@/constants";

export const Dumbbell = () => (
  <Svg accessible={false} width={30} height={30} viewBox="0 0 40 40">
    <Path fill={Constants.Colors.AMBER} d="M7 29 29 7l4 4-22 22Z" />
    <Path fill={Constants.Colors.TANGERINE} d="M2 23l4-4 15 15-4 4Zm17-17 4-4 15 15-4 4Z" />
    <Path fill={Constants.Colors.FLAME} d="M2 30l2-2 8 8-2 2Zm26-26 2-2 8 8-2 2Z" />
    <Path fill={Constants.Colors.GOLD} d="M6 19l3-3 15 15-3 3ZM16 9l3-3 15 15-3 3Z" />
  </Svg>
);
