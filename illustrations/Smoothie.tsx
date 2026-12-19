import Svg, { Path } from "react-native-svg";
import { Constants } from "@/constants";

export const Smoothie = () => (
  <Svg accessible={false} width={30} height={30} viewBox="0 0 40 40">
    <Path fill={Constants.Colors.MINT} d="M21 18 26 3l10-2 1 3-9 2-4 13Z" />
    <Path fill={Constants.Colors.CRIMSON} d="M8 13h24l-4 23H12Z" />
    <Path fill={Constants.Colors.FLAME} d="M9 15h18l-3 19H13Z" />
    <Path fill={Constants.Colors.WHITE} d="M7 10h26v5H7Zm6 8h3l1 12h-2Z" />
    <Path fill={Constants.Colors.GOLD} d="M20 10a9 9 0 1 0-12 8l-1-8Z" />
    <Path fill={Constants.Colors.TANGERINE} d="M18 9A7 7 0 0 0 5 9Z" />
  </Svg>
);
