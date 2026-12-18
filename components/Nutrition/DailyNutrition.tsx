import { StyleSheet, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { Colors, Utils } from "@/config";
import { useSelection } from "../../context/JourneyContext";
import { useLogView } from "@/hooks";
import { nutrients, nutrientKeys } from "../../models/logEntry";
import { Box } from "../Box";
import { CustomText, Section } from "../ui";

const accents = {
  protein: "#ff917e",
  carbs: "#ffc667",
  fat: "#bfa9ff",
  fibre: "#75dcbc",
};

function Ring({
  label,
  value,
  target,
  unit,
  color,
}: {
  label: string;
  value: number;
  target?: number;
  unit: string;
  color: string;
}) {
  const ratio = target ? Math.min(value / target, 1) : 0;
  const amount = Math.round(value * 10) / 10;
  const total = target ? `of ${target} ${unit}` : unit;
  return (
    <View
      accessible
      accessibilityLabel={`${label}, ${amount} ${total}`}
      style={styles.metric}
    >
      <View style={styles.circle}>
        <Svg width="100%" height="100%" viewBox="0 0 100 100">
          <Circle
            cx={50}
            cy={50}
            r={44}
            fill="none"
            stroke="#484b60"
            strokeWidth={8}
          />
          {ratio > 0 && (
            <Circle
              cx={50}
              cy={50}
              r={44}
              fill="none"
              stroke={color}
              strokeWidth={8}
              strokeLinecap="round"
              strokeDasharray={[ratio * 88 * Math.PI, 88 * Math.PI]}
              transform="rotate(-90 50 50)"
            />
          )}
        </Svg>
        <CustomText
          numberOfLines={1}
          adjustsFontSizeToFit
          style={styles.number}
        >
          {amount}
        </CustomText>
      </View>
      <CustomText style={[styles.label, { color }]}>{label}</CustomText>
      <CustomText style={styles.target}>{total}</CustomText>
    </View>
  );
}

export function DailyNutrition() {
  const { plan } = useSelection();
  const { entries } = useLogView();
  const meals = entries.filter(
    (entry) => entry.name !== null && entry.kind !== "exercise",
  );
  const partial = meals.some((entry) =>
    nutrientKeys.some((key) => entry[key] == null),
  );
  return (
    <Section title="Daily nutrition">
      <Box>
        <View style={styles.grid}>
          <Ring
            label="Energy"
            value={Utils.totalFood(entries)}
            unit="kcal"
            color="#ff776f"
            target={
              entries.find((entry) => entry.kind === "budget")?.value ??
              plan?.calories
            }
          />
          {nutrientKeys.map((key) => (
            <Ring
              key={key}
              label={nutrients[key]}
              unit="g"
              color={accents[key]}
              target={plan?.[key]}
              value={meals.reduce((sum, entry) => sum + (entry[key] ?? 0), 0)}
            />
          ))}
          <Ring
            label="Water"
            unit="ml"
            color="#79caff"
            target={plan?.water}
            value={entries.find((entry) => entry.kind === "water")?.value ?? 0}
          />
        </View>
        {partial && (
          <CustomText style={styles.target}>
            Partial totals · Some foods have missing nutrient values.
          </CustomText>
        )}
      </Box>
    </Section>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-around",
    rowGap: 20,
  },
  metric: { width: "33%", minWidth: 75, alignItems: "center", gap: 3 },
  circle: {
    width: "92%",
    maxWidth: 114,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  number: {
    position: "absolute",
    textAlign: "center",
    width: "72%",
    fontFamily: "SF-Semibold",
    fontSize: 21,
  },
  label: { fontFamily: "SF-Semibold", fontSize: 16 },
  target: { fontSize: 13, color: Colors.GREY, textAlign: "center" },
});
