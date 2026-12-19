import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { useAchievements } from "@/context";
import { useTheme, useContent } from "@/hooks";
import { Utils } from "@/services";
import { Icons } from "@/icons";
import type { LogDay, LogEntry } from "@/types";
import { FilterResults, CustomPressable, CustomText } from "../ui";
import { Box } from "../Box";

export const LogCalendar = ({
  today,
  date,
  select,
  entries,
}: {
  today: LogDay;
  date: Date;
  select: (date: Date) => void;
  entries?: LogEntry[];
}) => {
  const { loggedDays } = useAchievements();
  const { diary: t, log } = useContent();
  const { colors: c } = useTheme();
  const [month, setMonth] = useState<Date>();
  const expanded = !!month;
  const anchor = month ?? date;
  const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1, 12);
  const start = Utils.weekStart(expanded ? first : date);
  const count = expanded
    ? Math.ceil(
        (((first.getDay() + 6) % 7) + new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()) /
          7,
      ) * 7
    : 7;
  const next = expanded
    ? new Date(first.getFullYear(), first.getMonth() + 1, 1, 12)
    : Utils.shiftDate(start, 7);
  const previous = expanded
    ? new Date(first.getFullYear(), first.getMonth() - 1, 1, 12)
    : Utils.shiftDate(date, -7);
  const canAdvance = Utils.localDayKey(next) <= today.key;
  const selected = Utils.localDayKey(date);
  const choose = (day: Date) => {
    select(day);
    setMonth(undefined);
  };
  const move = (forward: boolean) => {
    if (expanded) setMonth(forward ? next : previous);
    else {
      const day = forward ? Utils.shiftDate(date, 7) : previous;
      choose(Utils.localDayKey(day) > today.key ? today.date : day);
    }
  };
  const mark = (logged: boolean, active = false) => (
    <View
      style={{
        width: 7,
        height: 7,
        borderRadius: 4,
        borderWidth: 1,
        borderColor: active ? c.onAccent : logged ? c.mint : c.outline,
        backgroundColor: logged ? (active ? c.onAccent : c.mint) : c.transparent,
      }}
    />
  );
  return (
    <Box style={{ padding: 10, gap: 5 }}>
      <View style={styles.row}>
        <CustomPressable
          accessibilityState={{ expanded }}
          style={[styles.row, { flex: 1, paddingLeft: 6, gap: 5, minHeight: 44 }]}
          onPress={() => setMonth(expanded ? undefined : date)}
        >
          <CustomText style={{ fontWeight: "600", fontSize: 17, flexShrink: 1 }}>
            {expanded ? t.month(anchor) : t.full(date)}
          </CustomText>
          <Icons.ChevronDown size={16} color={c.secondaryText} />
        </CustomPressable>
        <CustomPressable animate style={styles.action} onPress={() => choose(today.date)}>
          <CustomText style={{ color: c.accent, fontWeight: "600" }}>{log.sections.today}</CustomText>
        </CustomPressable>
        <CustomPressable
          accessibilityLabel={expanded ? t.previousMonth : t.previousWeek}
          style={styles.action}
          animate
          onPress={() => move(false)}
        >
          <Icons.ArrowLeft size={18} color={c.text} />
        </CustomPressable>
        <CustomPressable
          accessibilityLabel={expanded ? t.nextMonth : t.nextWeek}
          disabled={!canAdvance}
          style={[styles.action, !canAdvance && { opacity: 0.3 }]}
          animate
          onPress={() => move(true)}
        >
          <Icons.ArrowRight size={18} color={c.text} />
        </CustomPressable>
      </View>
      <View style={styles.row}>
        {t.weekdays.map((label, i) => (
          <CustomText
            key={i}
            style={{ flex: 1, textAlign: "center", fontSize: 12, color: c.secondaryText }}
          >
            {label}
          </CustomText>
        ))}
      </View>
      <FilterResults
        criteria={[expanded, anchor.getFullYear(), anchor.getMonth(), !expanded && anchor.getDate()]}
      >
        {Array.from({ length: count / 7 }, (_, week) => (
          <View key={week} style={styles.row}>
            {t.weekdays.map((_, i) => {
              const day = Utils.shiftDate(start, week * 7 + i);
              if (expanded && day.getMonth() !== first.getMonth())
                return <View key={i} style={{ flex: 1 }} />;
              const key = Utils.localDayKey(day),
                active = key === selected,
                future = key > today.key;
              const done = active && entries ? entries.some(Utils.isLoggedEntry) : loggedDays.has(key);
              const status = future ? t.future : done ? t.logged : t.missing;
              return (
                <CustomPressable
                  key={i}
                  accessibilityLabel={t.full(day) + ", " + status}
                  accessibilityState={{ selected: active, disabled: future }}
                  disabled={future}
                  style={[
                    styles.day,
                    { backgroundColor: active ? c.accent : c.transparent, opacity: future ? 0.32 : 1 },
                  ]}
                  onPress={() => choose(day)}
                >
                  <CustomText
                    style={{
                      fontWeight: "600",
                      color: active ? c.onAccent : key === today.key ? c.accent : c.text,
                    }}
                  >
                    {day.getDate()}
                  </CustomText>
                  {future ? <View style={{ height: 7 }} /> : mark(done, active)}
                </CustomPressable>
              );
            })}
          </View>
        ))}
      </FilterResults>
      <View style={[styles.row, { justifyContent: "center", gap: 6, paddingTop: 4 }]}>
        {mark(true)}
        <CustomText style={{ fontSize: 12, color: c.secondaryText, marginRight: 10 }}>
          {t.logged}
        </CustomText>
        {mark(false)}
        <CustomText style={{ fontSize: 12, color: c.secondaryText }}>{t.missing}</CustomText>
      </View>
    </Box>
  );
};
const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  action: { minHeight: 44, minWidth: 44, justifyContent: "center", alignItems: "center" },
  day: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 46,
    gap: 5,
    borderRadius: 14,
  },
});
