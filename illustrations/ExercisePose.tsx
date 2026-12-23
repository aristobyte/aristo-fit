import Svg, { G, Path, Circle, Ellipse } from "react-native-svg";
import { Constants } from "@/constants";
import type { Point } from "./exercises/base";
import { Diagram } from "./exercises/Diagram";
import { bodyweight } from "./exercises/bodyweight";
import { weights } from "./exercises/weights";
import { legs } from "./exercises/legs";
import { upper } from "./exercises/upper";
import { cables } from "./exercises/cables";
import { bars } from "./exercises/bars";
import { cardio } from "./exercises/cardio";
const { SKY, MINT, VIOLET, INK, AMBER, ROSE, CHARCOAL, WHITE, BRONZE } = Constants.Colors;
const shirts = { legs: AMBER, upper: SKY, core: VIOLET, cardio: ROSE, mobility: MINT };
const artists = [bars, bodyweight, weights, legs, upper, cables, cardio];
export const ExercisePose = ({
  id,
  group,
  start = false,
  size = 110,
}: {
  id: string;
  group: keyof typeof shirts;
  start?: boolean;
  size?: number;
}) => {
  const [family, variant] = id.split("-");
  const diagram = new Diagram(family, Number(variant), !start);
  if (!artists.some((draw) => draw(diagram))) return null;
  const { body, front, back, facing } = diagram;
  const [head, shoulder, hip, knee, foot, elbow, hand, farKnee, farFoot, farElbow, farHand] = body;
  const tint = shirts[group];
  function limb(from: Point, joint: Point, to: Point, leg: boolean, far: boolean) {
    const origin: Point = [from[0] + (facing ? (far ? -1 : 1) * (leg ? 5 : 9) : 0), from[1]];
    return (
      <G strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path
          d={`M${origin}L${joint} ${to}`}
          stroke={leg ? (far ? CHARCOAL : INK) : BRONZE}
          strokeWidth={leg ? 9 : 7}
        />
        <Path d={`M${origin}L${joint}`} stroke={leg ? VIOLET : tint} strokeWidth={leg ? 11 : 9} />
        {leg && <Path d={`M${to}l${facing && far ? -7 : 7} 1`} stroke={INK} strokeWidth={7} />}
      </G>
    );
  }
  return (
    <Svg width={size} height={(size * 128) / 144} viewBox="-6 -7 156 138">
      <Circle cx={72} cy={64} r={58} fill={tint} opacity={0.14} />
      <Ellipse cx={72} cy={116} rx={60} ry={5} fill={tint} opacity={0.3} />
      <G>{back}</G>
      <G opacity={0.84}>
        {farKnee && farFoot && limb(hip, farKnee, farFoot, true, true)}
        {farElbow && farHand && limb(shoulder, farElbow, farHand, false, true)}
      </G>
      <Path d={`M${head} L${shoulder}`} stroke={BRONZE} strokeWidth={9} />
      <Path d={`M${shoulder} L${hip}`} stroke={tint} strokeWidth={21} strokeLinecap="round" />
      {limb(hip, knee, foot, true, false)}
      {limb(shoulder, elbow, hand, false, false)}
      <Circle cx={head[0]} cy={head[1]} r={10} fill={BRONZE} />
      <Path d={`M${head[0] - 10} ${head[1] + 3} q-5 -18 13 -14 l8 6 -13 3 -4 7Z`} fill={INK} />
      <Circle cx={head[0] + 4} cy={head[1]} r={1.6} fill={WHITE} />
      {facing && <Circle cx={head[0] - 4} cy={head[1]} r={1.6} fill={WHITE} />}
      <G>{front}</G>
    </Svg>
  );
};
