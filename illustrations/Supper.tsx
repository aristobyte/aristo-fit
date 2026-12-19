import Svg, { Path } from "react-native-svg";
import { Constants } from "@/constants";

export const Supper = () => (
  <Svg accessible={false} width={30} height={30} viewBox="0 0 40 40">
    <Path fill={Constants.Colors.AMBER} d="M5 26a15 15 0 0 1 30 0Z" />
    <Path fill={Constants.Colors.TANGERINE} d="M22 11Q35 13 35 26H21q6-7 1-15Z" />
    <Path
      fill={Constants.Colors.FLAME}
      d="M17 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0M3 26h34v4H3Zm5 6h24l-4 3H12Z"
    />
    <Path fill={Constants.Colors.WHITE} d="M10 22q1-6 7-8v3q-4 2-4 5Z" />
  </Svg>
);
