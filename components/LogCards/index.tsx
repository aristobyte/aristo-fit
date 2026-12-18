import type { EntryKind, LogEntry, RecentFood, Editor } from "@/types";
import { useSelection } from "@/context";
import { View } from "react-native";

import { useContent } from "@/hooks";

import { Constants, Utils } from "@/services";
import { Box } from "../Box";
import { Button, CustomPressable, CustomText } from "../ui";
import { useStyles } from "./styles";

type Edit = (editor: Editor) => void;

export const RecentFoodCard = ({ food, onEdit }: { food: RecentFood; onEdit: Edit }) => {
  const styles = useStyles();
  const { common, log } = useContent();
  return (
    <Box style={styles.row}>
      <View style={styles.summary}>
        <CustomText style={styles.cardTitle}>{food.name}</CustomText>
        <CustomText style={styles.detail}>
          {log.foodDetails(food.value, log.kinds[food.kind])}
        </CustomText>
      </View>
      <Button
        accessibilityLabel={log.addAgain(food.name)}
        appearance="secondary"
        pressableStyle={styles.trailing}
        onPress={() => onEdit({ kind: food.kind, named: true, defaults: food })}
      >
        {common.add}
      </Button>
    </Box>
  );
};

export const EntryCard = ({
  kind,
  entries,
  onEdit,
}: {
  kind: EntryKind;
  entries: LogEntry[];
  onEdit: (editor: Editor) => void;
}) => {
  const styles = useStyles();
  const { common, log } = useContent();
  const title = log.kinds[kind];
  const exercise = kind === Constants.EntryKinds.EXERCISE;
  const total = Utils.sumEntries(entries);

  return (
    <Box>
      <View style={styles.row}>
        <CustomText style={styles.cardTitle}>{title}</CustomText>
        <CustomText style={styles.detail}>
          {exercise ? log.burned(total) : log.calories(total)}
        </CustomText>
      </View>

      {entries.map((entry) => (
        <CustomPressable
          key={entry.id}
          accessibilityRole="button"
          accessibilityLabel={log.editEntry(entry.name ?? "", entry.value)}
          onPress={() => onEdit({ kind, named: true, entry })}
          style={[styles.row, styles.entry]}
        >
          <CustomText style={styles.entryName}>{entry.name}</CustomText>
          <CustomText style={styles.detail}>{log.calories(entry.value)}</CustomText>
        </CustomPressable>
      ))}
      <View style={styles.row}>
        {entries.length === 0 && (
          <CustomText style={styles.detail}>{exercise ? log.noActivity : log.noFood}</CustomText>
        )}
        <Button
          accessibilityLabel={exercise ? log.addExercise : log.addToMeal(title)}
          appearance={entries.length ? "secondary" : "solid"}
          pressableStyle={styles.trailing}
          onPress={() => onEdit({ kind, named: true })}
        >
          {common.add}
        </Button>
      </View>
    </Box>
  );
};

export const BudgetCard = ({ entries, onEdit }: { entries: LogEntry[]; onEdit: Edit }) => {
  const styles = useStyles();
  const { common, log } = useContent();
  const { budget } = log;
  const budgetEntry = entries.find(({ kind }) => kind === Constants.MetricKinds.BUDGET);
  const { plan } = useSelection();
  const target = budgetEntry?.value ?? plan?.calories;
  const eaten = Utils.totalFood(entries);
  const remaining = target === undefined ? undefined : target - eaten;
  const progress = Utils.progress(eaten, target) * 100;
  const totals = [
    { label: budget.target, value: target },
    { label: budget.eaten, value: eaten },
    {
      label: remaining !== undefined && remaining < 0 ? budget.over : budget.remaining,
      value: remaining === undefined ? undefined : Math.abs(remaining),
    },
  ];

  return (
    <Box>
      <CustomText style={styles.cardTitle}>{budget.calories}</CustomText>
      <View style={styles.totals}>
        {totals.map(({ label, value }) => (
          <View key={label} style={styles.total}>
            <CustomText style={styles.detail}>{label}</CustomText>
            <CustomText style={styles.value}>
              {value === undefined ? common.noValue : log.number(value)}
            </CustomText>
          </View>
        ))}
      </View>
      {target !== undefined && (
        <View
          accessibilityRole="progressbar"
          accessibilityLabel={budget.progress}
          accessibilityValue={{ min: 0, max: 100, now: Math.round(progress) }}
          style={styles.track}
        >
          <View style={[styles.fill, { width: `${progress}%` }]} />
        </View>
      )}
      <CustomText style={styles.detail}>
        {target === undefined ? budget.empty : budget.detail}
      </CustomText>
      <Button
        appearance={target === undefined ? "solid" : "secondary"}
        pressableStyle={target === undefined ? undefined : styles.action}
        onPress={() =>
          onEdit({
            kind: Constants.MetricKinds.BUDGET,
            named: false,
            entry: budgetEntry,
            defaults: target ? { name: null, value: target } : undefined,
          })
        }
      >
        {target === undefined ? budget.setTarget : budget.editTarget}
      </Button>
    </Box>
  );
};

export const MeasurementCard = ({
  kind,
  entry,
  onEdit,
}: {
  kind: "weight" | "water";
  entry?: LogEntry;
  onEdit: Edit;
}) => {
  const styles = useStyles();
  const { log } = useContent();
  const water = kind === Constants.MetricKinds.WATER;
  return (
    <Box style={styles.row}>
      <View style={styles.summary}>
        <CustomText style={styles.cardTitle}>{log.kinds[kind]}</CustomText>
        <CustomText style={entry || water ? styles.value : styles.detail}>
          {water ? log.water(entry?.value ?? 0) : entry ? log.weight(entry.value) : log.noWeight}
        </CustomText>
      </View>
      <Button
        appearance={entry && !water ? "secondary" : "solid"}
        pressableStyle={styles.trailing}
        onPress={() => onEdit({ kind, named: false, entry })}
      >
        {water ? log.setWater : entry ? log.editWeight : log.logWeight}
      </Button>
    </Box>
  );
};
