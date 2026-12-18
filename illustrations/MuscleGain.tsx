import { G, Path, Rect } from "react-native-svg";

export const MuscleGain = () => (
  <G rotation={-35} origin="40,40">
    <Path d="M12 40h56" strokeWidth={5} />
    <Rect x={17} y={24} width={11} height={32} rx={4} fill="currentColor" stroke="none" />
    <Rect x={52} y={24} width={11} height={32} rx={4} fill="currentColor" stroke="none" />
    <Path d="M36 19h10m-5-5v10" />
  </G>
);
