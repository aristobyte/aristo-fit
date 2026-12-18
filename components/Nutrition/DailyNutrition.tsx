import { StyleSheet, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { Constants, Utils } from "@/services";
import { useSelection } from "@/context";
import { createThemedStyles, useTheme, useLogView, useContent, useConfig } from "@/hooks";
import { Box } from "../Box";
import { CustomText, Section } from "../ui";

const Ring = ({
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
}) => {
  const { colors } = useTheme();
  const styles = useStyles();
  const ratio = Utils.progress(value, target);
  const amount = Math.round(value * 10) / 10;
  const { nutrition } = useContent();
  const total = target ? nutrition.of(target, unit) : unit;
  return (
    <View accessible accessibilityLabel={nutrition.progress(label, amount, total)} style={styles.metric}>
      <View style={styles.circle}>
        <Svg width="100%" height="100%" viewBox="0 0 100 100">
          <Circle cx={50} cy={50} r={44} fill="none" stroke={colors.border} strokeWidth={8} />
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
        <CustomText numberOfLines={1} adjustsFontSizeToFit style={styles.number}>
          {amount}
        </CustomText>
      </View>
      <CustomText style={[styles.label, { color }]}>{label}</CustomText>
      <CustomText style={styles.target}>{total}</CustomText>
    </View>
  );
};

export const DailyNutrition = () => {
  const { colors } = useTheme();
  const styles = useStyles();
  const { nutrition, units } = useContent();
  const { nutrientKeys, nutrientColors } = useConfig();
  const { plan } = useSelection();
  const { entries } = useLogView();
  const meals = entries.filter(Utils.isFoodEntry);
  const partial = meals.some((entry) => nutrientKeys.some((key) => entry[key] == null));
  return (
    <Section title={nutrition.title}>
      <Box>
        <View style={styles.grid}>
          <Ring
            label={nutrition.energy}
            value={Utils.sumEntries(meals)}
            unit={units.calories}
            color={colors.flame}
            target={
              entries.find((entry) => entry.kind === Constants.MetricKinds.BUDGET)?.value ??
              plan?.calories
            }
          />
          {nutrientKeys.map((key) => (
            <Ring
              key={key}
              label={nutrition.nutrients[key]}
              unit={units.grams}
              color={colors[nutrientColors[key]]}
              target={plan?.[key]}
              value={Utils.sumEntries(meals, key)}
            />
          ))}
          <Ring
            label={nutrition.water}
            unit={units.millilitres}
            color={colors.sky}
            target={plan?.water}
            value={entries.find((entry) => entry.kind === Constants.MetricKinds.WATER)?.value ?? 0}
          />
        </View>
        {partial && <CustomText style={styles.target}>{nutrition.partial}</CustomText>}
      </Box>
    </Section>
  );
};

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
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
      fontFamily: Constants.Fonts.SEMIBOLD,
      fontSize: 21,
    },
    label: { fontFamily: Constants.Fonts.SEMIBOLD, fontSize: 16 },
    target: { fontSize: 13, color: colors.secondaryText, textAlign: "center" },
  }),
);
