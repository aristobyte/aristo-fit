import { useState } from "react";
import type { EntryKind, LogEntry, RecentFood, Editor } from "@/types";
import { useSelection, usePreferences } from "@/context";
import Swipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import { Icons } from "@/icons";
import { View } from "react-native";

import { useContent, useTheme, useConfig } from "@/hooks";

import { Constants, Utils } from "@/services";
import { Box } from "../Box";
import { Button, CustomPressable, CustomText } from "../ui";
import { useStyles } from "./styles";

type Edit = (editor: Editor, action?: "remove") => void;

export const RecentFoodCard = ({ food, onEdit }: { food: RecentFood; onEdit: Edit }) => {
  const styles = useStyles();
  const { common, log } = useContent();
  const { entryStyles } = useConfig();
  return (
    <Box style={styles.row}>
      <View style={styles.summary}>
        <CustomText style={styles.cardTitle}>{food.name}</CustomText>
        <CustomText style={styles.detail}>
          {log.foodDetails(food.value, log.kinds[food.kind])}
        </CustomText>
      </View>
      <Button
        tone={entryStyles[food.kind].tone}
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

const EntryRow = ({ entry, kind, onEdit }: { entry: LogEntry; kind: EntryKind; onEdit: Edit }) => {
  const { log } = useContent();
  const { colors } = useTheme();
  const styles = useStyles();
  const [revealed, setRevealed] = useState(false);
  const title = log.kinds[kind];
  const editor = { kind, named: true, entry };
  const name = entry.name ?? title;
  return (
    <View style={styles.entry}>
      <Swipeable
        onSwipeableOpen={() => setRevealed(true)}
        onSwipeableClose={() => setRevealed(false)}
        overshootLeft={false}
        overshootRight={false}
        renderLeftActions={(_, __, swipe) => (
          <View
            style={styles.trash}
            accessibilityElementsHidden={!revealed}
            importantForAccessibility={revealed ? "auto" : "no-hide-descendants"}
          >
            <Button
              appearance="danger"
              accessibilityLabel={log.removeNamedEntry(name)}
              onPress={() => {
                swipe.close();
                onEdit(editor, "remove");
              }}
            />
          </View>
        )}
      >
        <CustomPressable
          accessibilityLabel={log.editEntry(name, entry.value)}
          onPress={() => onEdit(editor)}
          style={({ pressed }) => [styles.entryRow, pressed && styles.pressed]}
        >
          <View style={styles.entryCopy}>
            <CustomText style={styles.entryName}>{name}</CustomText>
            <CustomText style={styles.detail}>{log.calories(entry.value)}</CustomText>
          </View>
          <Icons.ArrowRight color={colors.secondaryText} size={20} />
        </CustomPressable>
      </Swipeable>
    </View>
  );
};

export const EntryCard = ({
  kind,
  entries,
  onEdit,
}: {
  kind: EntryKind;
  entries: LogEntry[];
  onEdit: Edit;
}) => {
  const styles = useStyles();
  const { common, log } = useContent();
  const { entryStyles } = useConfig();
  const { icon, tone } = entryStyles[kind];
  const Icon = Icons[icon];
  const { colors } = useTheme();
  const title = log.kinds[kind];
  const exercise = kind === Constants.EntryKinds.EXERCISE;
  const total = Utils.sumEntries(entries);

  return (
    <Box>
      <View style={styles.row}>
        <View style={styles.heading}>
          <Icon size={22} color={colors[tone]} />
          <CustomText style={styles.cardTitle}>{title}</CustomText>
        </View>
        <CustomText style={styles.detail}>
          {exercise ? log.burned(total) : log.calories(total)}
        </CustomText>
      </View>

      {entries.map((entry) => (
        <EntryRow key={entry.id} entry={entry} kind={kind} onEdit={onEdit} />
      ))}
      <View style={styles.row}>
        {entries.length === 0 && (
          <CustomText style={styles.detail}>{exercise ? log.noActivity : log.noFood}</CustomText>
        )}
        <Button
          tone={tone}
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
  const { colors } = useTheme();
  const { options } = usePreferences();
  const { extras } = useContent();
  const water = kind === Constants.MetricKinds.WATER;
  return (
    <Box style={styles.row}>
      <View style={styles.summary}>
        <View style={styles.heading}>
          {water ? (
            <Icons.Drop size={19} color={colors.sky} />
          ) : (
            <Icons.Scale size={19} color={colors.accent} />
          )}
          <CustomText style={styles.cardTitle}>{log.kinds[kind]}</CustomText>
        </View>
        <CustomText style={entry || water ? styles.value : styles.detail}>
          {water
            ? options.litres
              ? extras.litreValue(entry?.value ?? 0)
              : log.water(entry?.value ?? 0)
            : entry
              ? log.weight(entry.value)
              : log.noWeight}
        </CustomText>
      </View>
      <Button
        tone={water ? "sky" : "accent"}
        accessibilityLabel={water ? log.waterAction : entry ? log.editWeight : log.weightAction}
        appearance={entry && !water ? "secondary" : "solid"}
        pressableStyle={styles.trailing}
        onPress={() => onEdit({ kind, named: false, entry })}
      >
        {water ? log.setWater : entry ? log.editWeight : log.logWeight}
      </Button>
    </Box>
  );
};
