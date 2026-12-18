import { Circle, G, Path } from "react-native-svg";

export const Endurance = () => (
  <G>
    <Circle cx={40} cy={43} r={22} />
    <Path d="M35 13h10m-5 0v8m17 6 5-5" />
    <Path d="M45 27 29 46h10l-4 13 16-20H41Z" stroke="none" fill="currentColor" />
  </G>
);
