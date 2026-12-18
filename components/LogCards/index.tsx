import { useSelection } from "../../context/JourneyContext";
import { View } from "react-native";

import { useContent } from "@/hooks";
import type { EntryKind, LogEntry, RecentFood } from "@/models";

import { Utils, type Editor } from "@/config";
import { Box } from "../Box";
import { Button, CustomPressable, CustomText } from "../ui";
import { styles } from "./styles";

type Edit = (editor: Editor) => void;

export function RecentFoodCard({
  food,
  onEdit,
}: {
  food: RecentFood;
  onEdit: Edit;
}) {
  const { log } = useContent();
  return (
    <Box>
      <CustomText style={styles.cardTitle}>{food.name}</CustomText>
      <CustomText style={styles.detail}>
        {log.foodDetails(food.value, log.kinds[food.kind])}
      </CustomText>
      <Button
        appearance="outline"
        pressableStyle={styles.action}
        onPress={() => onEdit({ kind: food.kind, named: true, defaults: food })}
      >
        {log.addAgain}
      </Button>
    </Box>
  );
}

export function EntryCard({
  kind,
  entries,
  onEdit,
}: {
  kind: EntryKind;
  entries: LogEntry[];
  onEdit: (editor: Editor) => void;
}) {
  const { log } = useContent();
  const title = log.kinds[kind];
  const exercise = kind === "exercise";
  const total = entries.reduce((sum, entry) => sum + entry.value, 0);

  return (
    <Box>
      <View style={styles.row}>
        <CustomText style={styles.cardTitle}>{title}</CustomText>
        <CustomText style={styles.detail}>
          {exercise ? log.burned(total) : log.calories(total)}
        </CustomText>
      </View>
      {entries.length === 0 && (
        <CustomText style={styles.detail}>
          {exercise ? log.noActivity : log.noFood}
        </CustomText>
      )}
      {entries.map((entry) => (
        <CustomPressable
          key={entry.id}
          accessibilityRole="button"
          accessibilityLabel={log.editEntry(entry.name ?? "", entry.value)}
          onPress={() => onEdit({ kind, named: true, entry })}
          style={[styles.row, styles.entry]}
        >
          <CustomText style={styles.entryName}>{entry.name}</CustomText>
          <CustomText style={styles.detail}>
            {log.calories(entry.value)}
          </CustomText>
        </CustomPressable>
      ))}
      <Button
        appearance="outline"
        pressableStyle={styles.action}
        onPress={() => onEdit({ kind, named: true })}
      >
        {exercise ? log.addExercise : log.addToMeal(title)}
      </Button>
    </Box>
  );
}

export function BudgetCard({
  entries,
  onEdit,
}: {
  entries: LogEntry[];
  onEdit: Edit;
}) {
  const { common, log } = useContent();
  const { budget } = log;
  const budgetEntry = entries.find(({ kind }) => kind === "budget");
  const { plan } = useSelection();
  const target = budgetEntry?.value ?? plan?.calories;
  const eaten = Utils.totalFood(entries);
  const remaining = target === undefined ? undefined : target - eaten;
  const progress = target ? Math.min(eaten / target, 1) * 100 : 0;
  const totals = [
    { label: budget.target, value: target },
    { label: budget.eaten, value: eaten },
    {
      label:
        remaining !== undefined && remaining < 0
          ? budget.over
          : budget.remaining,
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
        appearance="outline"
        pressableStyle={styles.action}
        onPress={() =>
          onEdit({ kind: "budget", named: false, entry: budgetEntry, defaults: target ? { name: null, value: target } : undefined })
        }
      >
        {target === undefined ? budget.setTarget : budget.editTarget}
      </Button>
    </Box>
  );
}

export function MeasurementCard({
  kind,
  entry,
  onEdit,
}: {
  kind: "weight" | "water";
  entry?: LogEntry;
  onEdit: Edit;
}) {
  const { log } = useContent();
  const water = kind === "water";
  return (
    <Box>
      <CustomText style={styles.cardTitle}>{log.kinds[kind]}</CustomText>
      <CustomText style={entry || water ? styles.value : styles.detail}>
        {water
          ? log.water(entry?.value ?? 0)
          : entry
            ? log.weight(entry.value)
            : log.noWeight}
      </CustomText>
      <Button
        appearance="outline"
        pressableStyle={styles.action}
        onPress={() => onEdit({ kind, named: false, entry })}
      >
        {water ? log.setWater : entry ? log.editWeight : log.logWeight}
      </Button>
    </Box>
  );
}
