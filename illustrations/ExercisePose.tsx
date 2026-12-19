import Svg, { G, Path, Circle, Ellipse, Rect } from "react-native-svg";
import { Constants } from "@/constants";
import type { Content } from "@/content";
type Move = Content["training"]["movements"][number][0];
type Point = [number, number];
type Pose = [
  head: Point,
  shoulder: Point,
  hip: Point,
  knee: Point,
  foot: Point,
  elbow: Point,
  hand: Point,
  farKnee?: Point,
  farFoot?: Point,
  farElbow?: Point,
  farHand?: Point,
];
const stand: Pose = [
  [72, 24],
  [72, 39],
  [72, 70],
  [80, 91],
  [82, 113],
  [84, 55],
  [85, 72],
  [64, 91],
  [62, 113],
  [60, 55],
  [59, 72],
];
const high: Pose = [
  [124, 65],
  [110, 63],
  [77, 78],
  [51, 90],
  [26, 104],
  [110, 86],
  [110, 113],
];
const knees: Pose = [
  [114, 56],
  [99, 58],
  [61, 58],
  [60, 87],
  [33, 88],
  [99, 80],
  [99, 102],
];
const floor: Pose = [
  [20, 105],
  [36, 105],
  [71, 105],
  [94, 80],
  [110, 111],
  [55, 110],
  [75, 111],
];
const hinge: Pose = [
  [101, 49],
  [89, 56],
  [56, 72],
  [70, 92],
  [65, 113],
  [90, 75],
  [90, 94],
];
const curl: Pose = [
  [72, 24],
  [72, 39],
  [72, 70],
  [80, 91],
  [82, 113],
  [88, 57],
  [91, 76],
  [64, 91],
  [62, 113],
  [56, 57],
  [53, 76],
];
const poses: Record<Move, [Pose, Pose]> = {
  wall: [
    [
      [50, 24],
      [50, 39],
      [50, 70],
      [67, 90],
      [85, 113],
      [62, 55],
      [64, 72],
    ],
    [
      [50, 42],
      [50, 57],
      [50, 88],
      [84, 88],
      [85, 113],
      [70, 61],
      [90, 61],
    ],
  ],
  kick: [
    knees,
    [
      [114, 56],
      [99, 58],
      [61, 58],
      [33, 58],
      [32, 31],
      [99, 80],
      [99, 102],
      [60, 87],
      [33, 88],
    ],
  ],
  chest: [
    [
      [20, 105],
      [36, 105],
      [71, 105],
      [94, 80],
      [110, 111],
      [36, 84],
      [36, 64],
    ],
    [
      [20, 105],
      [36, 105],
      [71, 105],
      [94, 80],
      [110, 111],
      [56, 105],
      [56, 85],
    ],
  ],
  crunch: [
    floor,
    [
      [31, 74],
      [41, 85],
      [71, 105],
      [94, 80],
      [110, 111],
      [62, 83],
      [83, 81],
    ],
  ],
  skate: [
    stand,
    [
      [106, 40],
      [96, 53],
      [81, 81],
      [105, 91],
      [99, 113],
      [83, 70],
      [65, 62],
      [54, 95],
      [29, 110],
      [114, 66],
      [130, 76],
    ],
  ],
  squat: [
    stand,
    [
      [90, 43],
      [81, 56],
      [54, 86],
      [88, 91],
      [80, 113],
      [102, 57],
      [124, 57],
      [76, 91],
      [68, 113],
    ],
  ],
  lunge: [
    stand,
    [
      [76, 39],
      [76, 54],
      [70, 85],
      [99, 86],
      [99, 113],
      [88, 70],
      [78, 80],
      [53, 108],
      [29, 112],
      [62, 70],
      [72, 80],
    ],
  ],
  hinge: [stand, hinge],
  calf: [
    stand,
    [
      [72, 18],
      [72, 33],
      [72, 64],
      [77, 85],
      [78, 107],
      [85, 49],
      [86, 66],
      [66, 85],
      [66, 107],
      [60, 49],
      [59, 66],
    ],
  ],
  bridge: [
    floor,
    [
      [20, 105],
      [36, 105],
      [64, 88],
      [93, 74],
      [110, 111],
      [55, 110],
      [75, 111],
    ],
  ],
  side: [
    stand,
    [
      [91, 39],
      [91, 54],
      [91, 85],
      [112, 89],
      [112, 113],
      [106, 64],
      [91, 61],
      [60, 99],
      [28, 113],
      [76, 64],
      [91, 61],
    ],
  ],
  press: [
    high,
    [
      [126, 98],
      [110, 95],
      [77, 98],
      [51, 101],
      [26, 104],
      [88, 95],
      [101, 113],
    ],
  ],
  kneePress: [
    [
      [120, 64],
      [105, 64],
      [76, 82],
      [52, 108],
      [26, 108],
      [105, 87],
      [105, 113],
    ],
    [
      [121, 99],
      [105, 96],
      [75, 101],
      [52, 108],
      [26, 108],
      [83, 96],
      [96, 113],
    ],
  ],
  curl: [
    curl,
    [
      [72, 24],
      [72, 39],
      [72, 70],
      [80, 91],
      [82, 113],
      [89, 58],
      [96, 38],
      [64, 91],
      [62, 113],
      [55, 58],
      [48, 38],
    ],
  ],
  overhead: [
    [
      [72, 34],
      [72, 49],
      [72, 78],
      [80, 95],
      [82, 113],
      [97, 50],
      [97, 32],
      [64, 95],
      [62, 113],
      [47, 50],
      [47, 32],
    ],
    [
      [72, 34],
      [72, 49],
      [72, 78],
      [80, 95],
      [82, 113],
      [86, 30],
      [87, 12],
      [64, 95],
      [62, 113],
      [58, 30],
      [57, 12],
    ],
  ],
  row: [
    hinge,
    [
      [101, 49],
      [89, 56],
      [56, 72],
      [63, 93],
      [65, 113],
      [66, 47],
      [71, 66],
    ],
  ],
  raise: [
    curl,
    [
      [72, 24],
      [72, 39],
      [72, 70],
      [80, 91],
      [82, 113],
      [98, 42],
      [117, 45],
      [64, 91],
      [62, 113],
      [46, 42],
      [27, 45],
    ],
  ],
  plank: [
    [
      [116, 87],
      [101, 85],
      [71, 94],
      [48, 111],
      [22, 111],
      [101, 111],
      [123, 111],
    ],
    [
      [116, 87],
      [101, 85],
      [71, 92],
      [45, 99],
      [19, 106],
      [101, 111],
      [123, 111],
    ],
  ],
  climber: [
    high,
    [
      [124, 65],
      [110, 63],
      [77, 78],
      [96, 96],
      [70, 107],
      [110, 86],
      [110, 113],
      [51, 90],
      [26, 104],
    ],
  ],
  bird: [
    knees,
    [
      [103, 56],
      [88, 58],
      [53, 58],
      [29, 58],
      [6, 58],
      [112, 58],
      [135, 58],
      [52, 87],
      [25, 88],
      [88, 80],
      [88, 102],
    ],
  ],
  dead: [
    [
      [20, 105],
      [36, 105],
      [71, 105],
      [71, 73],
      [100, 73],
      [36, 83],
      [36, 62],
    ],
    [
      [20, 105],
      [36, 105],
      [71, 105],
      [100, 98],
      [129, 92],
      [20, 90],
      [6, 75],
      [71, 73],
      [100, 73],
      [36, 83],
      [36, 62],
    ],
  ],
  march: [
    stand,
    [
      [72, 24],
      [72, 39],
      [72, 70],
      [98, 72],
      [98, 96],
      [89, 54],
      [102, 39],
      [69, 92],
      [67, 113],
      [53, 56],
      [65, 70],
    ],
  ],
  jack: [
    stand,
    [
      [72, 27],
      [72, 42],
      [72, 73],
      [88, 93],
      [105, 113],
      [95, 28],
      [107, 10],
      [56, 93],
      [39, 113],
      [49, 28],
      [37, 10],
    ],
  ],
  punch: [
    [
      [72, 30],
      [72, 45],
      [72, 76],
      [88, 92],
      [99, 113],
      [93, 53],
      [88, 33],
      [56, 92],
      [45, 113],
      [58, 56],
      [74, 39],
    ],
    [
      [72, 30],
      [72, 45],
      [72, 76],
      [88, 92],
      [99, 113],
      [97, 43],
      [120, 41],
      [56, 92],
      [45, 113],
      [58, 56],
      [74, 39],
    ],
  ],
  reach: [
    stand,
    [
      [72, 34],
      [72, 49],
      [72, 78],
      [80, 95],
      [82, 113],
      [86, 30],
      [87, 9],
      [64, 95],
      [62, 113],
      [58, 30],
      [57, 9],
    ],
  ],
  rock: [
    knees,
    [
      [84, 95],
      [72, 87],
      [37, 92],
      [60, 106],
      [30, 106],
      [95, 95],
      [117, 102],
    ],
  ],
};
const { SKY, MINT, VIOLET, INK, AMBER, ROSE, CHARCOAL, WHITE, BRONZE } = Constants.Colors;
const shirts = { legs: AMBER, upper: SKY, core: VIOLET, cardio: ROSE, mobility: MINT };
export const ExercisePose = ({
  move,
  group,
  start = false,
  size = 110,
}: {
  move: Move;
  group: keyof typeof shirts;
  start?: boolean;
  size?: number;
}) => {
  const [head, shoulder, hip, knee, foot, elbow, hand, farKnee, farFoot, farElbow, farHand] =
    poses[move][start ? 0 : 1];
  const tint = shirts[group];
  const weight = ["chest", "raise", "curl", "overhead", "row"].includes(move);
  const limb = (from: Point, joint: Point, to: Point, leg: boolean, far: boolean) => (
    <G strokeLinecap="round" strokeLinejoin="round" fill="none">
      <Path
        d={`M${from} L${joint} ${to}`}
        stroke={leg ? (far ? CHARCOAL : INK) : BRONZE}
        strokeWidth={leg ? 10 : 7}
      />
      <Path d={`M${from} L${joint}`} stroke={leg ? VIOLET : tint} strokeWidth={leg ? 12 : 9} />
      {leg ? (
        <Path d={`M${to} l8 1`} stroke={INK} strokeWidth={7} />
      ) : weight ? (
        <G>
          <Rect x={to[0] - 10} y={to[1] - 3} width={20} height={6} fill={INK} />
          {[-10, 5].map((x) => (
            <Rect key={x} x={to[0] + x} y={to[1] - 7} width={5} height={14} rx={2} fill={CHARCOAL} />
          ))}
        </G>
      ) : null}
    </G>
  );
  return (
    <Svg width={size} height={(size * 128) / 144} viewBox="0 0 144 128">
      <Circle cx={72} cy={64} r={58} fill={tint} opacity={0.14} />
      {move === "wall" && <Rect x={31} y={14} width={8} height={103} rx={4} fill={SKY} />}
      <Ellipse cx={72} cy={116} rx={60} ry={5} fill={tint} opacity={0.3} />
      <G opacity={0.78}>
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
    </Svg>
  );
};
