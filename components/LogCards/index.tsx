import { useState } from "react";
import type { EntryKind, LogEntry, RecentFood, Editor } from "@/types";
import { useSelection, usePreferences } from "@/context";
import Swipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import { Icons } from "@/icons";
import { View } from "react-native";

import { useContent, useTheme, useConfig } from "@/hooks";

import { PlanningService, Constants, Utils } from "@/services";
import { Box } from "../Box";
import { Button, CustomPressable, CustomText, MotionItem, MotionFill } from "../ui";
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
  const { planner, units } = useContent();
  const session = entry.session
    ? PlanningService.session(undefined, undefined, entry.session)
    : undefined;
  const summary =
    session &&
    [
      session.mode === "lift" || session.mode === "body"
        ? session.sets +
          " × " +
          session.reps +
          (session.load ? " × " + session.load + " " + units.kilograms : "")
        : "",
      session.minutes && planner.minutes(Number(session.minutes.replace(",", "."))),
      session.distance && session.distance + " " + units.kilometres,
    ]
      .filter(Boolean)
      .join(" · ");
  const name = entry.name ?? title;
  return (
    <MotionItem style={styles.entry}>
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
            {!!summary && <CustomText style={styles.detail}>{summary}</CustomText>}
            <CustomText style={styles.detail}>{log.calories(entry.value)}</CustomText>
          </View>
          <Icons.ArrowRight color={colors.secondaryText} size={20} />
        </CustomPressable>
      </Swipeable>
    </MotionItem>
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
          onPress={() => onEdit({ kind, named: true, pick: true })}
        >
          {common.add}
        </Button>
      </View>
    </Box>
  );
};

export const BudgetCard = ({ entries, onEdit }: { entries: LogEntry[]; onEdit: Edit }) => {
  const styles = useStyles();
  const { log, extras, units } = useContent();
  const { budget } = log;
  const budgetEntry = entries.find(({ kind }) => kind === Constants.MetricKinds.BUDGET);
  const { plan } = useSelection();
  const target = budgetEntry?.value ?? plan?.calories;
  const eaten = Utils.totalFood(entries);
  const remaining = target === undefined ? undefined : target - eaten;
  const progress = Utils.progress(eaten, target);
  const { colors } = useTheme();

  const over = remaining !== undefined && remaining < 0;
  const tint = over ? colors.rose : colors.accent;
  return (
    <Box>
      <View style={styles.row}>
        <View style={styles.summary}>
          <View style={styles.heading}>
            <Icons.Fire size={19} color={tint} />
            <CustomText style={[styles.detail, { color: tint, fontWeight: "600" }]}>
              {remaining === undefined ? budget.eaten : over ? budget.over : budget.remaining}
            </CustomText>
          </View>
          <View style={[styles.heading, { alignItems: "baseline" }]}>
            <CustomText
              numberOfLines={1}
              adjustsFontSizeToFit
              style={{ fontWeight: "700", fontSize: 34, flexShrink: 1 }}
            >
              {log.number(remaining === undefined ? eaten : Math.abs(remaining))}
            </CustomText>
            <CustomText style={styles.detail}>{units.calories}</CustomText>
          </View>
        </View>
        <Button
          icon="Flag"
          appearance={target ? "secondary" : "solid"}
          accessibilityLabel={target ? budget.editTarget : budget.setTarget}
          pressableStyle={styles.trailing}
          onPress={() =>
            onEdit({
              kind: Constants.MetricKinds.BUDGET,
              named: false,
              entry: budgetEntry,
              defaults: target ? { name: null, value: target } : undefined,
            })
          }
        >
          {target ? extras.editGoal : extras.setGoal}
        </Button>
      </View>
      {target !== undefined && (
        <>
          <View
            accessibilityRole="progressbar"
            accessibilityLabel={budget.progress}
            accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}
            style={[
              styles.track,
              { height: 10, borderRadius: 6, backgroundColor: Utils.mix(colors.surface, tint, 0.15) },
            ]}
          >
            <MotionFill progress={progress}
              style={[styles.fill, { backgroundColor: tint, borderRadius: 6 }]}
            />
          </View>
          <View style={styles.row}>
            <View style={styles.heading}>
              <Icons.Cloche size={17} color={colors.mint} />
              <CustomText style={styles.detail}>{budget.eaten}</CustomText>
              <CustomText style={{ fontWeight: "600" }}>{log.number(eaten)}</CustomText>
            </View>
            <View style={[styles.heading, styles.trailing]}>
              <CustomText style={styles.detail}>{budget.target}</CustomText>
              <CustomText style={{ fontWeight: "600" }}>{log.number(target)}</CustomText>
            </View>
          </View>
        </>
      )}
      <CustomText style={styles.detail}>
        {target === undefined ? budget.empty : budget.detail}
      </CustomText>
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
  const { metricStyles } = useConfig();
  const { icon, tone } = metricStyles[kind];
  const Icon = Icons[icon];
  return (
    <Box style={styles.row}>
      <View style={styles.summary}>
        <View style={styles.heading}>
          <Icon size={19} color={colors[tone]} />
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
        tone={tone}
        accessibilityLabel={water ? log.waterAction : entry ? log.editWeight : log.weightAction}
        appearance={entry && !water ? "secondary" : "solid"}
        pressableStyle={styles.trailing}
        onPress={() => onEdit({ kind, named: false, entry })}
      >
        {water ? log.setWater : entry ? log.editWeight : log.logEntry}
      </Button>
    </Box>
  );
};
