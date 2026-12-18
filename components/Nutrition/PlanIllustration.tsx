import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import type { PlanType } from "@/data/plan";

const accents: Record<PlanType, string> = {
  fatLoss: "#ff9069",
  muscleGain: "#bfa9ff",
  recomposition: "#ff8176",
  maintenance: "#72dbb7",
  endurance: "#ffca62",
};

function SymbolArt({ type, accent }: { type: PlanType; accent: string }) {
  switch (type) {
    case "fatLoss":
      return (
        <G>
          <Path
            d="M37 13C38 28 20 32 20 46a20 20 0 0 0 40 0c0-9-5-17-10-21 1 7-2 10-5 12 1-10-2-18-8-24Z"
            fill={accent}
            stroke="none"
          />
          <Path d="M40 39v17m-7-7 7 7 7-7" />
        </G>
      );
    case "muscleGain":
      return (
        <G rotation={-35} origin="40,40">
          <Path d="M12 40h56" strokeWidth={5} />
          <Rect x={17} y={24} width={11} height={32} rx={4} fill={accent} stroke="none" />
          <Rect x={52} y={24} width={11} height={32} rx={4} fill={accent} stroke="none" />
          <Path d="M36 19h10m-5-5v10" />
        </G>
      );
    case "recomposition":
      return (
        <G>
          <Path d="M16 40a24 24 0 0 1 43-14l-1-10m1 10-10 1" stroke={accent} />
          <Path d="M64 40a24 24 0 0 1-43 14l1 10m-1-10 10-1" />
          <Path d="M25 40h30m-25-6v12m5-15v18m10-18v18m5-15v12" stroke={accent} />
        </G>
      );
    case "maintenance":
      return (
        <G>
          <Path d="M40 18v44m-11 0h22M17 28h46" />
          <Path d="m23 29-9 17h18Zm34 0-9 17h18Z" stroke={accent} />
          <Path d="M14 46a9 8 0 0 0 18 0m16 0a9 8 0 0 0 18 0" fill={accent} stroke={accent} />
          <Circle cx={40} cy={28} r={5} fill={accent} stroke="none" />
        </G>
      );
    case "endurance":
      return (
        <G>
          <Circle cx={40} cy={43} r={22} />
          <Path d="M35 13h10m-5 0v8m17 6 5-5" />
          <Path d="M45 27 29 46h10l-4 13 16-20H41Z" stroke="none" fill={accent} />
        </G>
      );
  }
}

export function PlanIllustration({ type }: { type: PlanType }) {
  const accent = accents[type];
  return (
    <Svg width={76} height={76} viewBox="0 0 80 80" accessible={false}>
      <Circle cx={40} cy={40} r={39} fill={accent} fillOpacity={0.12} />
      <G fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
        <SymbolArt type={type} accent={accent} />
      </G>
    </Svg>
  );
}
