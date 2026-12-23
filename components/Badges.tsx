import { Spinner } from "./ui/Spinner";
import { FilterResults } from "./ui/Motion";
import { EmptyState } from "./EmptyState";
import { Icons } from "@/icons";
import { useCallback, useMemo, useState, useRef } from "react";
import { useFocusEffect } from "expo-router";
import { Modal, ScrollView, StyleSheet, View } from "react-native";
import type { DailyLogRow } from "@/models";
import { useReducedMotion, useJourney, useAchievements, usePreferences, useSelection } from "@/context";
import { createThemedStyles, useConfig, useContent, useTheme } from "@/hooks";
import { databaseService, Utils, Constants } from "@/services";
import { Illustrations } from "@/illustrations";
import { Box } from "./Box";
import { Button, CustomText, CustomPressable, Section, MotionFill } from "./ui";

export const AchievementsSection = ({ preview = false }: { preview?: boolean }) => {
  const reduced = useReducedMotion();
  const { extras: copy, diary } = useContent();
  const { earned: unlocked } = useAchievements();
  const { options } = usePreferences();
  const { profile, plan } = useSelection();
  const { badges, profileStats } = useConfig();
  const { colors } = useTheme();
  const styles = useStyles();
  const [rows, setRows] = useState<DailyLogRow[]>();
  const [failed, setFailed] = useState(false);
  const [expanded, setExpanded] = useState(!preview);
  const [filter, setFilter] = useState<"showAll" | "earned" | "locked">("showAll");
  const [selected, select] = useState<string>();

  const request = useRef(0);
  const readHistory = useCallback(function () {
    const id = ++request.current;
    async function load() {
      setFailed(false);
      try {
        const data = await databaseService.readAll("daily_log");
        if (id === request.current) setRows(data);
      } catch {
        if (id === request.current) setFailed(true);
      }
    }
    void load();
    return function () {
      request.current++;
    };
  }, []);
  useFocusEffect(readHistory);
  const progress = useMemo(
    () => Utils.badgeProgress(rows ?? [], options, profile, plan),
    [rows, options, profile, plan],
  );
  const items = badges.flatMap(({ key, goals, icon }) =>
    goals.map((goal, tier) => {
      const value = progress[key];
      const earned = value >= goal || unlocked.includes(key + tier);
      const { name, detail } = copy.badgesCopy[key];
      return {
        key,
        id: key + tier,
        goal,
        tier,
        icon,
        earned,
        value,
        name,
        detail,
        rank: goals.length > 1 ? copy.tiers[tier] : "",
      };
    }),
  );
  const earned = items.filter((item) => item.earned);
  const visible = expanded
    ? items.filter((item) => filter === "showAll" || item.earned === (filter === "earned"))
    : [...items]
        .sort((a, b) => Number(b.earned) - Number(a.earned) || b.value / b.goal - a.value / a.goal)
        .slice(0, 3);
  const current = visible.find((item) => item.id === selected);
  if (failed)
    return (
      <Box>
        <CustomText>{copy.loadFailed}</CustomText>
        <Button onPress={() => readHistory()}>{copy.retry}</Button>
      </Box>
    );
  if (!rows) return <Spinner label={copy.loading} />;
  return (
    <Section title={copy.badges}>
      {preview && (
        <Box>
          <View style={styles.stats}>
            {profileStats.map(({ key, icon, tone }) => {
              const Icon = Icons[icon];
              return (
                <View key={key} style={styles.stat}>
                  <Icon size={20} color={colors[tone]} />
                  <CustomText style={[styles.value, { color: colors[tone] }]}>
                    {progress[key]}
                  </CustomText>
                  <CustomText style={styles.meta}>{copy[key]}</CustomText>
                </View>
              );
            })}
          </View>
        </Box>
      )}
      <Box>
        <CustomText style={styles.subtitle}>{copy.count(earned.length, items.length)}</CustomText>
        <View style={styles.track}>
          <MotionFill progress={earned.length / items.length} style={styles.fill} />
        </View>
        <CustomText style={styles.meta}>{copy.rules}</CustomText>
        <View style={styles.filters}>
          {(["showAll", "earned", "locked"] as const).map((key) => (
            <Button
              key={key}
              selected={filter === key}
              appearance={filter === key ? "solid" : "quiet"}
              onPress={() => {
                setExpanded(true);
                setFilter(key);
                select(undefined);
              }}
            >
              {copy[key]}
            </Button>
          ))}
        </View>
        <FilterResults criteria={[filter, expanded]}>
          {visible.length === 0 && (
            <EmptyState
              scene="badge"
              title={diary.badges}
              detail={copy.nothing}
              action={{ label: copy.showAll, onPress: () => setFilter("showAll") }}
            />
          )}
          <View style={styles.grid}>
            {visible.map((item) => (
              <CustomPressable
                key={item.id}
                accessibilityState={{ selected: current === item }}
                accessibilityLabel={[
                  item.name,
                  item.rank,
                  item.earned ? copy.earned : copy.locked,
                  copy.progress(item.value, item.goal),
                  item.detail,
                ].join(". ")}
                onPress={() => select(selected === item.id ? undefined : item.id)}
                style={[styles.tile, current === item && styles.selected]}
              >
                <Illustrations.Badge
                  group={item.key}
                  icon={item.icon}
                  tier={item.tier}
                  earned={item.earned}
                />
                <CustomText style={styles.name}>{item.name}</CustomText>
                {!!item.rank && <CustomText style={styles.meta}>{item.rank}</CustomText>}
                <CustomText style={styles.meta}>
                  {item.earned ? copy.earned : copy.progress(item.value, item.goal)}
                </CustomText>
              </CustomPressable>
            ))}
          </View>
        </FilterResults>
        {current && (
          <Modal transparent statusBarTranslucent navigationBarTranslucent animationType={reduced ? "none" : "fade"} onRequestClose={() => select(undefined)}>
            <View style={styles.overlay}>
              <CustomPressable
                style={StyleSheet.absoluteFill}
                onPress={() => select(undefined)}
                accessibilityLabel={copy.close}
              />
              <Box style={styles.modal}>
                <ScrollView contentContainerStyle={styles.details}>
                  <Illustrations.Badge
                    group={current.key}
                    icon={current.icon}
                    tier={current.tier}
                    earned={current.earned}
                  />
                  <CustomText style={styles.value}>{current.name}</CustomText>
                  <CustomText style={styles.meta}>
                    {[current.rank, current.earned ? copy.earned : copy.locked]
                      .filter(Boolean)
                      .join(" · ")}
                  </CustomText>
                  <CustomText style={styles.explain}>{current.detail}</CustomText>
                  <CustomText style={styles.subtitle}>
                    {copy.progress(
                      current.earned ? Math.max(current.value, current.goal) : current.value,
                      current.goal,
                    )}
                  </CustomText>
                </ScrollView>
                <Button onPress={() => select(undefined)}>{copy.close}</Button>
              </Box>
            </View>
          </Modal>
        )}
        {preview && (
          <Button
            animate
            appearance="secondary"
            onPress={() => {
              setExpanded(!expanded);
              select(undefined);
              setFilter("showAll");
            }}
          >
            {expanded ? copy.less : copy.seeAll}
          </Button>
        )}
      </Box>
    </Section>
  );
};
const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    stats: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
    stat: { flexBasis: 60, flexGrow: 1, alignItems: "center", gap: 4 },
    value: { fontSize: 23, fontWeight: Constants.Fonts.SEMIBOLD, color: colors.accent },
    subtitle: { fontSize: 18, fontWeight: Constants.Fonts.SEMIBOLD },
    track: { height: 6, borderRadius: 4, overflow: "hidden", backgroundColor: colors.border },
    fill: { height: 6, backgroundColor: colors.accent },
    grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "flex-start", rowGap: 14 },
    tile: {
      width: "33.33%",
      minWidth: 80,
      alignItems: "center",
      paddingVertical: 6,
      paddingHorizontal: 3,
      gap: 3,
      borderRadius: 14,
    },
    selected: { backgroundColor: colors.selected },
    overlay: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.backdrop,
      padding: 24,
    },
    modal: { width: "100%", maxWidth: 380, maxHeight: "80%" },
    details: { alignItems: "center", gap: 10, paddingTop: 12 },
    name: { fontWeight: Constants.Fonts.SEMIBOLD, textAlign: "center", fontSize: 14 },
    explain: { padding: 8, textAlign: "center", lineHeight: 21 },
    meta: { color: colors.secondaryText, fontSize: 13, lineHeight: 18, textAlign: "center" },
    filters: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center" },
  }),
);

export const BadgeCelebration = () => {
  const reduced = useReducedMotion();
  const { pending, blocked, acknowledge } = useAchievements();
  const { active } = useJourney();
  const { training, extras } = useContent();
  const { badges } = useConfig();
  const styles = useStyles();
  const badge = badges.find(({ key, goals }) => goals.some((_, tier) => key + tier === pending[0]));
  if (!badge || blocked || active) return null;
  const tier = badge.goals.findIndex((_, index) => badge.key + index === pending[0]);
  const { name, detail } = extras.badgesCopy[badge.key];
  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent animationType={reduced ? "none" : "fade"} onRequestClose={acknowledge}>
      <View style={styles.overlay}>
        <Box style={styles.modal}>
          <ScrollView contentContainerStyle={styles.details}>
            <CustomText accessibilityRole="header" style={styles.value}>
              {training.congratulations}
            </CustomText>
            <Illustrations.Badge group={badge.key} tier={tier} icon={badge.icon} earned />
            <CustomText style={styles.subtitle}>{name}</CustomText>
            <CustomText style={styles.meta}>
              {[
                badge.goals.length > 1 ? extras.tiers[tier] : null,
                extras.progress(badge.goals[tier], badge.goals[tier]),
              ]
                .filter(Boolean)
                .join(" · ")}
            </CustomText>
            <CustomText style={styles.explain}>{detail}</CustomText>
          </ScrollView>
          <Button icon={pending.length > 1 ? "ArrowRight" : "Check"} onPress={acknowledge}>
            {pending.length > 1 ? training.next : training.done}
          </Button>
        </Box>
      </View>
    </Modal>
  );
};
