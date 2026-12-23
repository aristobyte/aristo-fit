import { useEffect } from "react";
import { Animated, Easing, useAnimatedValue, StyleSheet, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { Constants, Utils } from "@/services";
import { useReducedMotion, useSelection, usePreferences } from "@/context";
import { createThemedStyles, useTheme, useLogView, useContent, useConfig } from "@/hooks";
import { Box } from "../Box";
import { Button, CustomText, Section } from "../ui";

const Arc = Animated.createAnimatedComponent(Circle);
const circumference = 88 * Math.PI;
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
  const reduced = useReducedMotion();
  const filled = useAnimatedValue(reduced ? ratio : 0);
  useEffect(() => {
    if (reduced) {
      filled.setValue(ratio);
      return;
    }
    const animation = Animated.timing(filled, { toValue: ratio, duration: 460, easing: Easing.out(Easing.cubic), useNativeDriver: false });
    animation.start();
    return () => animation.stop();
  }, [filled, ratio, reduced]);
  const amount = Math.round(value * 1000) / 1000;
  const { nutrition } = useContent();
  const total = target ? nutrition.of(target, unit) : unit;
  return (
    <View accessible accessibilityLabel={nutrition.progress(label, amount, total)} style={styles.metric}>
      <View style={styles.circle}>
        <Svg width="100%" height="100%" viewBox="0 0 100 100">
          <Circle cx={50} cy={50} r={44} fill="none" stroke={colors.border} strokeWidth={8} />
          <Arc opacity={filled.interpolate({ inputRange: [0, 0.005], outputRange: [0, 1], extrapolate: "clamp" })}
            cx={50}
            cy={50}
            r={44}
            fill="none"
            stroke={color}
            strokeWidth={8}
            strokeLinecap="round"
            strokeDasharray={[circumference, circumference]}
            strokeDashoffset={filled.interpolate({
              inputRange: [0, 1],
              outputRange: [circumference, 0],
            })}
            transform="rotate(-90 50 50)"
          />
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
  const { display, unit, nutrition, units, log, extras } = useContent();
  const { nutrientKeys, nutrientColors } = useConfig();
  const { options } = usePreferences();
  const divisor = options.litres ? 1000 : 1;
  const { plan } = useSelection();
  const { entries, openEditor } = useLogView();
  const budget = entries.find((entry) => entry.kind === Constants.MetricKinds.BUDGET);
  const target = budget?.value ?? plan?.calories;
  const remaining = target === undefined ? undefined : target - Utils.totalFood(entries);
  const meals = entries.filter(Utils.isFoodEntry);
  const partial = meals.some((entry) => nutrientKeys.some((key) => entry[key] == null));
  return (
    <Section title={nutrition.title}>
      <Box>
        <View style={styles.grid}>
          <Ring
            label={nutrition.energy}
            value={display(Utils.totalFood(entries), "calories")}
            unit={units.calories}
            color={colors.flame}
            target={target && display(target, "calories")}
          />
          {nutrientKeys.map((key) => (
            <Ring
              key={key}
              label={nutrition.nutrients[key]}
              unit={unit(key)}
              color={colors[nutrientColors[key]]}
              target={plan && display(plan[key], key)}
              value={display(Utils.sumEntries(meals, key), key)}
            />
          ))}
          <Ring
            label={nutrition.water}
            unit={options.litres ? extras.litre : units.millilitres}
            color={colors.sky}
            target={plan?.water ? plan.water / divisor : undefined}
            value={
              (entries.find((entry) => entry.kind === Constants.MetricKinds.WATER)?.value ?? 0) / divisor
            }
          />
        </View>
        <View style={styles.budget}>
          <View style={styles.balance}>
            <CustomText style={styles.date}>{log.sections.budget}</CustomText>
            <CustomText
              style={[
                styles.label,
                { color: remaining != null && remaining < 0 ? colors.rose : colors.text },
              ]}
            >
              {remaining == null ? log.budget.empty : extras.balance(Math.abs(remaining), remaining < 0)}
            </CustomText>
          </View>
          <Button
            icon="Flag"
            pressableStyle={{ marginLeft: "auto" }}
            appearance={target ? "secondary" : "solid"}
            accessibilityLabel={target ? log.budget.editTarget : log.budget.setTarget}
            onPress={() =>
              openEditor({
                kind: Constants.MetricKinds.BUDGET,
                named: false,
                entry: budget,
                defaults: target ? { name: null, value: target } : undefined,
              })
            }
          >
            {target ? extras.editGoal : extras.setGoal}
          </Button>
        </View>
        {partial && <CustomText style={styles.target}>{nutrition.partial}</CustomText>}
      </Box>
    </Section>
  );
};

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    budget: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 10,
      alignItems: "center",
      paddingTop: 12,
      borderTopColor: colors.border,
      borderTopWidth: StyleSheet.hairlineWidth,
    },
    balance: { flexGrow: 1, flexBasis: 145, gap: 4 },
    date: { fontSize: 13, color: colors.secondaryText },
    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-around",
      rowGap: 12,
    },
    metric: { width: "33%", minWidth: 75, alignItems: "center", gap: 3 },
    circle: {
      width: "84%",
      maxWidth: 92,
      aspectRatio: 1,
      alignItems: "center",
      justifyContent: "center",
    },
    number: {
      position: "absolute",
      textAlign: "center",
      width: "72%",
      fontWeight: Constants.Fonts.SEMIBOLD,
      fontSize: 18,
    },
    label: { fontWeight: Constants.Fonts.SEMIBOLD, fontSize: 16 },
    target: { fontSize: 13, color: colors.secondaryText, textAlign: "center" },
  }),
);
