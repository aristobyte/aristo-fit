import { Circle, G, Path } from "react-native-svg";

export const Maintenance = () => (
  <G>
    <Path d="M40 18v44m-11 0h22M17 28h46" />
    <Path d="m23 29-9 17h18Zm34 0-9 17h18Z" stroke="currentColor" />
    <Path d="M14 46a9 8 0 0 0 18 0m16 0a9 8 0 0 0 18 0" fill="currentColor" stroke="currentColor" />
    <Circle cx={40} cy={28} r={5} fill="currentColor" stroke="none" />
  </G>
);
