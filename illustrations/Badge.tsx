import { FriedEgg } from "./FriedEgg";
import { Apple } from "./Apple";
import { Sandwich } from "./Sandwich";
import { Smoothie } from "./Smoothie";
import { Supper } from "./Supper";
import { Dumbbell } from "./Dumbbell";
import type { BadgeKey } from "@/types";
import { View, StyleSheet } from "react-native";
import Svg, { Circle, Path, Polygon } from "react-native-svg";
import { Icons } from "@/icons";
import { Constants } from "@/constants";

const { BRONZE, SILVER, GOLD, PLATINUM, INK, CRIMSON, FLAME, WHITE } = Constants.Colors;
const metals = [BRONZE, SILVER, GOLD, PLATINUM];
const shapes = [
  "40,3 66,13 77,39 66,65 40,76 14,65 3,39 14,13",
  "40,2 74,17 73,47 63,62 40,78 17,62 7,47 6,17",
  "40,1 51,9 65,8 70,21 79,31 75,45 77,56 63,63 54,75 40,73 26,75 17,63 3,56 5,45 1,31 10,21 15,8 29,9",
  "40,1 78,39 40,77 2,39",
];
const artwork: Partial<Record<BadgeKey, React.ComponentType>> = {
  breakfast: FriedEgg,
  morningSnack: Apple,
  lunch: Sandwich,
  afternoonSnack: Smoothie,
  dinner: Supper,
  workouts: Dumbbell,
};
const ribbons: Partial<Record<BadgeKey, string>> = {
  protein: Constants.Colors.MINT,
  carbs: Constants.Colors.MINT,
  fat: Constants.Colors.ORANGE,
  fibre: Constants.Colors.MINT,
  water: Constants.Colors.SKY,
  hydration: Constants.Colors.MINT,
  loss: Constants.Colors.GOLD,
  streak: Constants.Colors.GOLD,
  regular: Constants.Colors.SKY,
  days: Constants.Colors.MINT,
  pair: Constants.Colors.SKY,
  months: Constants.Colors.MINT,
  weeks: Constants.Colors.SKY,
  weekday: Constants.Colors.MINT,
  weekend: Constants.Colors.AMBER,
  complete: Constants.Colors.MINT,
};
export const Badge = ({
  group,
  icon,
  tier,
  earned,
}: {
  group: BadgeKey;
  icon: keyof typeof Icons;
  tier: number;
  earned: boolean;
}) => {
  const Icon = Icons[icon];
  const Art = artwork[group];
  const ribbon = ribbons[group] ?? CRIMSON;
  const metal = metals[tier];
  return (
    <View style={[styles.badge, !earned && styles.locked]} accessible={false}>
      <Svg width={72} height={80} viewBox="0 0 80 90" accessible={false}>
        <Path fill={ribbon} d="M17 53 9 88l14-6 10 7 7-30Z" />
        <Path fill={ribbons[group] ?? FLAME} d="M63 53l8 35-14-6-10 7-7-30Z" />
        <Polygon points={shapes[tier]} fill={metal} />
        <Circle cx={40} cy={38} r={29} fill={INK} stroke={WHITE} strokeWidth={1.5} />
        <Circle
          cx={40}
          cy={38}
          r={25}
          fill={metal}
          fillOpacity={0.15}
          stroke={metal}
          strokeWidth={1.5}
        />
        <Path
          d="M11 24Q22 6 40 7"
          fill="none"
          stroke={WHITE}
          strokeOpacity={0.65}
          strokeWidth={3}
          strokeLinecap="round"
        />
        {Array.from({ length: tier + 1 }, (_, i) => (
          <Circle key={i} cx={40 + (i - tier / 2) * 7} cy={61} r={2.2} fill={WHITE} />
        ))}
      </Svg>
      <View style={styles.symbol}>{Art ? <Art /> : <Icon size={28} color={metal} />}</View>
    </View>
  );
};
const styles = StyleSheet.create({
  badge: { width: 72, height: 80, alignItems: "center" },
  symbol: { position: "absolute", top: 19 },
  locked: { opacity: 0.5 },
});
