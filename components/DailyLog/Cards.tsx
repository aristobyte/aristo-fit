import { View } from "react-native";

import { Button, Card, CustomPressable, CustomText } from "../ui";
import type { EntryKind, LogEntry } from "./logStorage";
import { number, titles, totalFood, type Editor } from "./model";
import { styles } from "./styles";

type Edit = (editor: Editor) => void;

export function EntryCard({
  kind,
  entries,
  onEdit,
}: {
  kind: EntryKind;
  entries: LogEntry[];
  onEdit: (editor: Editor) => void;
}) {
  const title = titles[kind];
  const exercise = kind === "exercise";
  const total = entries.reduce((sum, entry) => sum + entry.value, 0);

  return (
    <Card>
      <View style={styles.row}>
        <CustomText style={styles.cardTitle}>{title}</CustomText>
        <CustomText style={styles.detail}>
          {number.format(total)} kcal{exercise ? " burned" : ""}
        </CustomText>
      </View>
      {entries.length === 0 && (
        <CustomText style={styles.detail}>{exercise ? "No activity logged" : "No food logged"}</CustomText>
      )}
      {entries.map((entry) => (
        <CustomPressable
          key={entry.id}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${entry.name}, ${entry.value} calories`}
          onPress={() => onEdit({ kind, named: true, entry })}
          style={[styles.row, styles.entry]}
        >
          <CustomText style={styles.entryName}>{entry.name}</CustomText>
          <CustomText style={styles.detail}>{number.format(entry.value)} kcal</CustomText>
        </CustomPressable>
      ))}
      <Button
        appearance="outline"
        pressableStyle={styles.action}
        onPress={() => onEdit({ kind, named: true })}
      >
        {exercise ? "Add exercise" : `Add to ${title.toLowerCase()}`}
      </Button>
    </Card>
  );
}

export function BudgetCard({ entries, onEdit }: { entries: LogEntry[]; onEdit: Edit }) {
  const budgetEntry = entries.find(({ kind }) => kind === "budget");
  const target = budgetEntry?.value;
  const eaten = totalFood(entries);
  const remaining = target === undefined ? undefined : target - eaten;
  const progress = target ? Math.min(eaten / target, 1) * 100 : 0;
  const totals = [
    { label: "Target", value: target },
    { label: "Eaten", value: eaten },
    {
      label: remaining !== undefined && remaining < 0 ? "Over budget" : "Remaining",
      value: remaining === undefined ? undefined : Math.abs(remaining),
    },
  ];

  return (
    <Card>
      <CustomText style={styles.cardTitle}>Calories</CustomText>
      <View style={styles.totals}>
        {totals.map(({ label, value }) => (
          <View key={label} style={styles.total}>
            <CustomText style={styles.detail}>{label}</CustomText>
            <CustomText style={styles.value}>{value === undefined ? "—" : number.format(value)}</CustomText>
          </View>
        ))}
      </View>
      {target !== undefined && (
        <View accessibilityRole="progressbar" accessibilityLabel="Calorie target used"
          accessibilityValue={{ min: 0, max: 100, now: Math.round(progress) }} style={styles.track}>
          <View style={[styles.fill, { width: `${progress}%` }]} />
        </View>
      )}
      <CustomText style={styles.detail}>
        {target === undefined ? "Set a target to see your remaining calories." : "Food calories only. Exercise is logged separately."}
      </CustomText>
      <Button appearance="outline" pressableStyle={styles.action}
        onPress={() => onEdit({ kind: "budget", named: false, entry: budgetEntry })}>
        {target === undefined ? "Set calorie target" : "Edit calorie target"}
      </Button>
    </Card>
  );
}

export function MeasurementCard({
  kind, entry, onEdit,
}: {
  kind: "weight" | "water";
  entry?: LogEntry;
  onEdit: Edit;
}) {
  const water = kind === "water";
  const unit = water ? "mL" : "kg";
  return (
    <Card>
      <CustomText style={styles.cardTitle}>{titles[kind]}</CustomText>
      <CustomText style={entry || water ? styles.value : styles.detail}>
        {entry ? `${number.format(entry.value)} ${unit}` : water ? "0 mL" : "No weigh-in today"}
      </CustomText>
      <Button appearance="outline" pressableStyle={styles.action}
        onPress={() => onEdit({ kind, named: false, entry })}>
        {water ? "Set water total" : entry ? "Edit weight" : "Log weight"}
      </Button>
    </Card>
  );
}
