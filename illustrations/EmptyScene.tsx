import Svg, { G, Path, Circle, Rect, Ellipse } from "react-native-svg";
import { Constants } from "@/constants";

const { INK, WHITE, SKY, MINT, AMBER, ROSE, VIOLET, GOLD, FLAME } = Constants.Colors;
export type Scene = "search" | "food" | "gym" | "basket" | "badge" | "plan" | "diary" | "create";
export const EmptyScene = ({ scene, size = 228 }: { scene: Scene; size?: number }) => {
  const tint = {
    search: SKY,
    food: AMBER,
    gym: VIOLET,
    basket: MINT,
    badge: GOLD,
    plan: ROSE,
    diary: SKY,
    create: AMBER,
  }[scene];
  return (
    <Svg width={size} height={size * 0.7} viewBox="0 0 240 168">
      <Path
        fill={tint}
        opacity={0.15}
        d="M37 110Q8 38 84 30Q118 8 155 23Q226 26 205 96Q199 157 137 145Q64 161 37 110Z"
      />
      <Ellipse cx={120} cy={144} rx={75} ry={7} fill={tint} opacity={0.25} />
      <G fill={tint}>
        <Path d="M39 54l3 10 10 3-10 3-3 10-3-10-10-3 10-3ZM192 16l3 9 9 3-9 3-3 9-3-9-9-3 9-3Z" />
        <Circle cx={205} cy={101} r={4} />
        <Circle cx={66} cy={24} r={3} />
      </G>
      <G stroke={INK} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
        {scene === "food" ? (
          <>
            <Circle cx={120} cy={85} r={55} fill={WHITE} />
            <Circle cx={120} cy={85} r={40} fill={AMBER} stroke={GOLD} opacity={0.5} />
            <Path d="M92 76Q92 48 121 62Q154 60 146 95Q135 128 111 109Q76 107 92 76Z" fill={WHITE} />
            <Circle cx={119} cy={85} r={15} fill={GOLD} />
            <Path d="M50 72v58M42 52v20h16V52M50 52v20M191 130V52Q175 64 179 90h12" fill={MINT} />
          </>
        ) : scene === "gym" ? (
          <G rotation={-16} origin="120,85">
            <Rect x={37} y={77} width={166} height={16} rx={5} fill={WHITE} />
            {[47, 67, 151, 173].map((x, i) => (
              <Rect
                key={x}
                x={x}
                y={i === 0 || i === 3 ? 55 : 41}
                width={20}
                height={i === 0 || i === 3 ? 60 : 88}
                rx={8}
                fill={i === 0 || i === 3 ? SKY : tint}
              />
            ))}
            <Path d="M125 54l-23 34h17l-5 27 26-36h-17Z" fill={GOLD} />
          </G>
        ) : scene === "basket" ? (
          <>
            <Path d="M87 89L73 31Q80 13 92 27L113 77" fill={AMBER} />
            <Path d="M142 66Q127 40 148 28Q161 38 157 59Q166 33 184 47Q185 68 152 79" fill={MINT} />
            <Circle cx={128} cy={66} r={21} fill={ROSE} />
            <Path d="M63 81h114l-13 57H76Z" fill={MINT} />
            <Rect x={54} y={73} width={132} height={17} rx={7} fill={WHITE} />
            <Path d="M93 103l3 20M120 103v20M147 103l-3 20" />
          </>
        ) : scene === "badge" ? (
          <>
            <Path d="M87 89l-16 51 24-8 13 13 12-45 14 45 12-13 24 8-18-51" fill={ROSE} />
            <Circle cx={120} cy={69} r={47} fill={AMBER} />
            <Circle cx={120} cy={69} r={37} fill={GOLD} />
            <Path d="M120 43l9 17 20 3-15 14 3 19-17-10-17 10 3-19-15-14 20-3Z" fill={WHITE} />
          </>
        ) : (
          <>
            <G rotation={-7} origin="116,85">
              <Rect x={65} y={29} width={100} height={108} rx={15} fill={tint} />
              <Rect x={73} y={34} width={94} height={96} rx={11} fill={WHITE} />
              <Path d="M74 59h92M94 23v20M143 23v20" fill="none" />
              {scene === "diary" ? (
                [0, 1, 2, 3, 4, 5].map((i) => (
                  <Rect
                    key={i}
                    x={86 + (i % 3) * 24}
                    y={72 + Math.floor(i / 3) * 25}
                    width={13}
                    height={13}
                    rx={4}
                    stroke="none"
                    fill={i % 3 ? SKY : MINT}
                  />
                ))
              ) : (
                <Path d="M90 77h48M90 93h30M90 109h23" stroke={tint} />
              )}
            </G>
            {scene === "search" ? (
              <>
                <Path d="M160 111l25 27" strokeWidth={16} />
                <Path d="M160 111l25 27" stroke={AMBER} strokeWidth={8} />
                <Circle cx={142} cy={92} r={31} fill={SKY} />
                <Path d="M125 89q2-12 15-14" stroke={WHITE} fill="none" />
              </>
            ) : scene === "plan" ? (
              <Path d="M147 138V62l41 14-41 16" fill={FLAME} />
            ) : (
              <>
                <Circle cx={160} cy={113} r={28} fill={scene === "create" ? AMBER : MINT} />
                <Path d="M148 113h24M160 101v24" />
              </>
            )}
          </>
        )}
      </G>
    </Svg>
  );
};
