import type { Editor } from "@/types";
import { PlanCard } from "./PlanCard";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { useContent, useLogView, useTheme, useExercises } from "@/hooks";
import { useCalendar, useSelection } from "@/context";
import { Constants, PlanningService, Utils } from "@/services";
import { ExerciseSequence } from "./ExerciseSequence";
import { Illustrations } from "@/illustrations";
import { Icons } from "@/icons";
import { Box } from "./Box";
import {
  ActionRow,
  Button,
  CustomPressable,
  CustomText,
  DisclosureArrow,
  FilterResults,
  Reveal,
  Section,
} from "./ui";

export const TrainingSchedule = ({
  monthly = false,
  picker,
}: {
  monthly?: boolean;
  picker?: { type: string; open: (editor: Editor) => void };
}) => {
  const { profile } = useSelection();
  const { date, entries, openEditor } = useLogView();
  const { select } = useCalendar();
  const { colors: c } = useTheme();
  const { planner: t, diary, plans, plan, training, log, units, common } = useContent();
  const exercises = useExercises();
  const [preview, setPreview] = useState<Date>();
  const [expanded, expand] = useState<string>();
  const today = Utils.today();
  const selected = preview ?? date;
  const day = selected.getDate();
  const key = Utils.localDayKey(selected);
  const future = key > today.key;
  const current = key === today.key;
  const title = monthly ? t.calendar : current ? t.today : t.my + " · " + diary.full(selected);
  const y = selected.getFullYear(),
    m = selected.getMonth();
  const monthDay = (d: number, offset = 0) => new Date(y, m + offset, d, 12);
  const start = (monthDay(1).getDay() + 6) % 7;
  const last = monthDay(0, 1).getDate();
  const choose = (d: Date) => {
    expand(undefined);
    if (Utils.localDayKey(d) > today.key) setPreview(d);
    else {
      setPreview(undefined);
      select(Utils.localDayKey(d) === today.key ? undefined : d);
    }
  };
  if (!profile && picker) return null;
  if (!profile)
    return (
      <Section title={title}>
        <Box>
          <ActionRow
            label={plan.choose}
            detail={t.pick}
            icon="CalendarCheck"
            onPress={() => router.push("/user/plan")}
          />
        </Box>
      </Section>
    );
  const ids = PlanningService.training(profile, day);
  const rules = Constants.Energy;
  const duration = Number(profile.choices?.duration || rules.defaultMinutes);
  const weights = ids.map((id) => {
    const mode = PlanningService.session(id).mode;
    return mode === "cardio" && profile.plan === "endurance"
      ? rules.enduranceWeight
      : rules.sessionWeights[mode];
  });
  const sum = weights.reduce((a, b) => a + b, 0);
  const times = weights.map(
    (_, i) =>
      Math.round((duration * weights.slice(0, i + 1).reduce((a, b) => a + b, 0)) / sum) -
      Math.round((duration * weights.slice(0, i).reduce((a, b) => a + b, 0)) / sum),
  );
  const count = PlanningService.frequency(profile);
  const shift = (n: number) => choose(monthDay(Math.min(day, monthDay(0, n + 1).getDate()), n));
  const rows = ids.map((id, index) => {
    const minutes = times[index];
    const item = exercises.find((e) => e.id === id);
    if (!item || (picker && !Utils.matchesWorkout(item, picker.type))) return null;
    const session = PlanningService.session(id, minutes);
    const active = expanded === id;
    const done =
      !future &&
      entries.some(
        (e) =>
          e.kind === "exercise" &&
          (e.name === item.name ||
            PlanningService.session(undefined, undefined, e.session).exerciseId === id),
      );
    const add = () =>
      (picker?.open ?? openEditor)({
        kind: "exercise",
        named: true,
        defaults: { name: item.name, value: 0 },
        exerciseId: id,
        sessionMinutes: minutes,
        notes: item.cue,
      });
    return (
      <View
        key={id}
        style={{
          gap: 12,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderColor: c.border,
          paddingTop: 8,
        }}
      >
        <View style={styles.row}>
          <CustomPressable
            animate={false}
            style={[styles.row, { flex: 1 }]}
            onPress={picker ? add : () => expand(active ? undefined : id)}
            accessibilityState={picker ? undefined : { expanded: active }}
          >
            <Illustrations.ExercisePose id={item.id} group={item.group} size={58} />
            <View style={{ flex: 1, gap: 4 }}>
              <CustomText style={{ fontWeight: "600" }}>{item.name}</CustomText>
              <CustomText style={{ fontSize: 13, color: done ? c.mint : c.secondaryText }}>
                {done
                  ? t.complete
                  : session.mode === "cardio" || session.mode === "stretch"
                    ? t.minutes(minutes)
                    : session.sets + " × " + session.reps + " · " + minutes + " " + units.minutes}
              </CustomText>
            </View>
            {!picker && <DisclosureArrow expanded={active} />}
          </CustomPressable>
          {!future && (
            <Button
              icon={done ? "Check" : "Plus"}
              tone="violet"
              appearance={done ? "secondary" : "solid"}
              accessibilityLabel={
                done ? log.addAgain(item.name) : training.logWorkout + " · " + item.name
              }
              onPress={add}
            >
              {common.add}
            </Button>
          )}
        </View>
        {!picker && (
          <Reveal open={active}>
            <ExerciseSequence id={item.id} group={item.group} />
            <CustomText>{item.setup}</CustomText>
            <CustomText>{item.motion}</CustomText>
            <CustomText style={{ color: c.secondaryText }}>{item.cue}</CustomText>
          </Reveal>
        )}
      </View>
    );
  });
  if (picker) {
    if (future || !rows.some(Boolean)) return null;
    return (
      <PlanCard highlight="violet">
        <View style={styles.row}>
          <Icons.Dumbbell size={20} color={c.violet} />
          <CustomText style={[styles.name, { color: c.violet }]}>
            {current ? t.today : diary.full(selected)}
          </CustomText>
        </View>
        {rows}
      </PlanCard>
    );
  }
  return (
    <Section title={title}>
      {monthly && (
        <Box style={{ padding: 10 }}>
          <View style={styles.row}>
            <Button
              icon="ArrowLeft"
              accessibilityLabel={t.previous}
              appearance="quiet"
              onPress={() => shift(-1)}
            />
            <CustomText style={[styles.name, { textAlign: "center" }]}>
              {diary.month(selected)}
            </CustomText>
            <Button
              icon="ArrowRight"
              accessibilityLabel={t.next}
              appearance="quiet"
              onPress={() => shift(1)}
            />
          </View>
          <View style={styles.week}>
            {diary.weekdays.map((d, i) => (
              <CustomText key={i} style={[styles.cell, { color: c.secondaryText, textAlign: "center" }]}>
                {d}
              </CustomText>
            ))}
          </View>
          <FilterResults criteria={[y, m]}>
            <View style={styles.week}>
              {Array.from({ length: start + last }, (_, i) => {
                const num = i - start + 1;
                if (num < 1) return <View key={i} style={styles.cell} />;
                const value = monthDay(num);
                const scheduled = PlanningService.training(profile, num).length > 0;
                const active = day === num;
                const isToday = Utils.localDayKey(value) === today.key;
                return (
                  <CustomPressable
                    key={i}
                    style={[
                      styles.cell,
                      styles.date,
                      { backgroundColor: active ? c.accent : isToday ? c.selected : c.transparent },
                    ]}
                    accessibilityLabel={diary.full(value) + " · " + (scheduled ? t.scheduled : t.rest)}
                    accessibilityState={{ selected: active }}
                    onPress={() => choose(value)}
                  >
                    <CustomText
                      style={{
                        color: active ? c.onAccent : c.text,
                        fontWeight: isToday ? "700" : "400",
                      }}
                    >
                      {num}
                    </CustomText>
                    <View
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: 3,
                        backgroundColor: scheduled ? (active ? c.onAccent : c.violet) : c.transparent,
                      }}
                    />
                  </CustomPressable>
                );
              })}
            </View>
          </FilterResults>
          <View style={styles.row}>
            <Icons.Dumbbell size={18} color={c.violet} />
            <CustomText style={{ flex: 1, color: c.secondaryText }}>{t.sessions(count)}</CustomText>
            <Button appearance="secondary" onPress={() => choose(today.date)}>
              {log.sections.today}
            </Button>
          </View>
          <CustomText style={{ fontSize: 13, color: c.secondaryText }}>{t.repeat}</CustomText>
        </Box>
      )}
      <FilterResults criteria={[key, profile.plan]}>
        <Box>
          <View style={styles.row}>
            <Icons.CalendarCheck color={c.accent} size={22} />
            <CustomText style={styles.name}>{plans[profile.plan].title}</CustomText>
            <CustomText style={{ color: c.secondaryText }}>
              {ids.length ? t.minutes(duration) : t.rest}
            </CustomText>
          </View>
          {monthly && <CustomText style={{ color: c.secondaryText }}>{diary.full(selected)}</CustomText>}
          {future && <CustomText>{t.future}</CustomText>}
          {!ids.length && <CustomText>{t.recover}</CustomText>}
          {rows}
          {!monthly && (
            <Button
              icon="CalendarCheck"
              appearance="secondary"
              onPress={() => router.push("/user/my-workout")}
            >
              {t.full}
            </Button>
          )}
        </Box>
      </FilterResults>
    </Section>
  );
};
const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  name: { flex: 1, fontSize: 17, fontWeight: "600" },
  week: { flexDirection: "row", flexWrap: "wrap" },
  cell: { width: "14.2857%" },
  date: { height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center", gap: 3 },
});
