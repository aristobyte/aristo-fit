import Svg, { Path } from "react-native-svg";
import { Constants } from "@/constants";

export const Sandwich = () => (
  <Svg accessible={false} width={30} height={30} viewBox="0 0 40 40">
    <Path fill={Constants.Colors.TANGERINE} d="M3 23h34v6L19 38 3 30Z" />
    <Path fill={Constants.Colors.MINT} d="M2 21l17-8 19 8v5l-7 1-3 4-5-1-4 4-6-4-5 1-6-5Z" />
    <Path fill={Constants.Colors.CRIMSON} d="M4 20l15-9 17 9v4l-17 6-15-6Z" />
    <Path fill={Constants.Colors.GOLD} d="M3 17h34v5l-6 1-3 7-5-5-5 2-15-6Z" />
    <Path fill={Constants.Colors.TANGERINE} d="M3 14h34v5l-18 7-16-7Z" />
    <Path fill={Constants.Colors.AMBER} d="M3 14 19 4l18 10-18 8Z" />
    <Path fill={Constants.Colors.WHITE} d="M12 13l3-2 2 1-3 2Zm6 3 3-2 2 1-3 2Zm3-6 2-1 2 1-2 1Z" />
  </Svg>
);
