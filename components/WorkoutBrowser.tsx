import { EmptyState } from "./EmptyState";
import { Constants } from "@/services";
import { useState } from "react";
import { ScrollView, View, StyleSheet } from "react-native";
import { Icons } from "@/icons";
import { Illustrations } from "@/illustrations";
import { useContent, useExercises, useLogView, useTheme } from "@/hooks";
import { usePreferences } from "@/context";
import { Box } from "./Box";
import { Button, CustomInput, CustomPressable, CustomText, Section } from "./ui";
import { CreateWorkout, OriginLabel, Templates } from "./Templates";

export const WorkoutBrowser = ({ savedOnly = false }: { savedOnly?: boolean }) => {
  const { training: t, extras, diary } = useContent();
  const { options, saving, error, toggle } = usePreferences();
  const { openEditor } = useLogView();
  const { colors } = useTheme();
  const [query, search] = useState("");
  const [equipment, pick] = useState("all");
  const [category, choose] = useState("all");
  const [saved, filter] = useState(savedOnly);
  const [selected, expand] = useState<string>();
  const [limit, show] = useState<number>(Constants.WORKOUT_PAGE_SIZE);
  const needle = query.trim().toLowerCase();
  const owned = options.templates.filter((t) => t.kind === "exercise");
  const mine = saved ? owned.filter((t) => t.name.toLowerCase().includes(needle)) : [];
  const gym = category === "gym";
  const items = useExercises().filter(
    (item) =>
      (!saved || options.workouts.includes(item.id)) &&
      (gym
        ? !!item.equipment && (equipment === "all" || item.equipment === equipment)
        : category === "all" || item.group === category) &&
      [item.name, item.equipment ? t.equipment[item.equipment] : ""]
        .join(" ")
        .toLowerCase()
        .includes(needle),
  );
  return (
    <Section title={savedOnly ? t.saved : t.library}>
      <View
        style={[
          styles.row,
          { backgroundColor: colors.surface, paddingHorizontal: 14, borderRadius: 14 },
        ]}
      >
        <Icons.Search color={colors.secondaryText} size={19} />
        <CustomInput
          style={{ flex: 1, backgroundColor: colors.transparent }}
          value={query}
          onChangeText={(value) => {
            search(value);
            show(Constants.WORKOUT_PAGE_SIZE);
          }}
          accessibilityLabel={t.search}
          placeholder={t.search}
        />
      </View>
      {!savedOnly && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          <Button
            icon="Dumbbell"
            tone="violet"
            appearance={gym ? "solid" : "secondary"}
            onPress={() => {
              choose("gym");
              filter(false);
              pick("all");
              search("");
              show(Constants.WORKOUT_PAGE_SIZE);
            }}
          >
            {t.gym}
          </Button>
          <Button
            icon="Heart"
            tone="rose"
            appearance={saved ? "solid" : "secondary"}
            onPress={() => {
              filter(!saved);
              choose("all");
              show(Constants.WORKOUT_PAGE_SIZE);
            }}
          >
            {extras.savedCount(owned.length + options.workouts.length)}
          </Button>
          {Object.entries({ all: t.all, ...t.groups }).map(([key, label]) => (
            <Button
              key={key}
              appearance={!saved && category === key ? "solid" : "secondary"}
              onPress={() => {
                choose(key);
                filter(false);
                show(Constants.WORKOUT_PAGE_SIZE);
              }}
            >
              {label}
            </Button>
          ))}
        </ScrollView>
      )}
      {gym && (
        <>
          <CustomText accessibilityRole="header" style={{ fontWeight: "600", fontSize: 21 }}>
            {t.gym}
          </CustomText>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
            {Object.entries({ all: t.all, ...t.equipment }).map(([key, title]) => (
              <Button
                key={key}
                tone="violet"
                appearance={equipment === key ? "solid" : "secondary"}
                onPress={() => {
                  pick(key);
                  show(Constants.WORKOUT_PAGE_SIZE);
                }}
              >
                {title}
              </Button>
            ))}
          </View>
          <CustomText style={{ fontSize: 14, color: colors.secondaryText }}>{t.gymHint}</CustomText>
        </>
      )}
      {error && <CustomText accessibilityRole="alert">{extras.error}</CustomText>}
      <Templates items={mine} />
      {!items.length &&
        !mine.length &&
        (saved && !needle ? (
          <EmptyState scene="gym" title={diary.workouts} detail={t.empty} />
        ) : (
          <EmptyState
            scene="search"
            title={diary.search}
            detail={extras.noMatches}
            action={{
              label: diary.reset,
              onPress: () => {
                search("");
                if (gym) pick("all");
                else choose("all");
                show(Constants.WORKOUT_PAGE_SIZE);
              },
            }}
          />
        ))}
      {items.slice(0, limit).map(({ id, group, name, move, setup, motion, cue, equipment: gear }) => {
        const active = id === selected;
        const liked = options.workouts.includes(id);
        const Arrow = active ? Icons.ChevronDown : Icons.ArrowRight;
        return (
          <Box key={id}>
            <CustomPressable
              accessibilityLabel={name}
              accessibilityState={{ expanded: active }}
              style={styles.row}
              onPress={() => expand(active ? undefined : id)}
            >
              {!active && <Illustrations.ExercisePose move={move} group={group} size={84} />}
              <View style={{ flex: 1, gap: 4 }}>
                <OriginLabel />
                <CustomText style={{ fontWeight: "600", fontSize: 18 }}>{name}</CustomText>
                <CustomText style={{ fontSize: 14, color: colors.secondaryText }}>
                  {[t.groups[group], gear && t.equipment[gear]].filter(Boolean).join(" · ")}
                </CustomText>
              </View>
              {liked && <Icons.Heart color={colors.rose} size={16} />}
              <Arrow size={18} color={colors.secondaryText} />
            </CustomPressable>
            {active && (
              <>
                <View
                  style={[
                    styles.row,
                    {
                      justifyContent: "space-evenly",
                      gap: 0,
                      backgroundColor: colors.background,
                      borderRadius: 15,
                      paddingVertical: 10,
                    },
                  ]}
                >
                  <Illustrations.ExercisePose move={move} group={group} start />
                  <Icons.ArrowRight color={colors.mutedText} size={18} />
                  <Illustrations.ExercisePose move={move} group={group} />
                </View>
                {[setup, motion, cue].map((step, index) => (
                  <View key={step} style={styles.row}>
                    <CustomText style={{ color: colors.accent, fontWeight: "600" }}>
                      {index + 1}
                    </CustomText>
                    <CustomText style={{ flex: 1, lineHeight: 22 }}>{step}</CustomText>
                  </View>
                ))}
                <CustomText style={{ color: colors.secondaryText, fontSize: 13 }}>{t.safety}</CustomText>
                <Button
                  icon="CirclePlus"
                  onPress={() =>
                    openEditor({
                      kind: "exercise",
                      named: true,
                      defaults: { name, value: 0 },
                      notes: cue,
                    })
                  }
                >
                  {t.logWorkout}
                </Button>
                <Button
                  icon="Heart"
                  tone="rose"
                  appearance="secondary"
                  disabled={saving}
                  onPress={() => toggle("workouts", id)}
                >
                  {liked ? t.unsave : t.saveWorkout}
                </Button>
              </>
            )}
          </Box>
        );
      })}
      {limit < items.length && (
        <Button appearance="secondary" onPress={() => show(limit + Constants.WORKOUT_PAGE_SIZE)}>
          {extras.more}
        </Button>
      )}
    </Section>
  );
};
export const WorkoutLibrary = () => (
  <>
    <CreateWorkout />
    <WorkoutBrowser />
  </>
);
const styles = StyleSheet.create({ row: { flexDirection: "row", alignItems: "center", gap: 10 } });
