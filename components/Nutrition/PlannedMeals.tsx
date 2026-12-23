import { useState } from "react";
import { Image, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { usePreferences, useSelection } from "@/context";
import { useContent, useTheme, useLogView, useRecipes, useConfig } from "@/hooks";
import { ContentService, PlanningService, Utils } from "@/services";
import type { Editor, EntryKind, MealSlot, Recipe } from "@/types";
import { Icons } from "@/icons";
import { PlanCard } from "../PlanCard";
import { Box } from "../Box";
import {
  Button,
  CustomText,
  CustomPressable,
  Section,
  Reveal,
  Spinner,
  FilterResults,
  ActionRow,
} from "../ui";

export const PlannedMeals = ({ kind, open }: { kind?: EntryKind; open?: (editor: Editor) => void }) => {
  const { date, openEditor, entries } = useLogView();
  const { profile, plan } = useSelection();
  const {
    onboarding,
    planner: t,
    plan: copy,
    log,
    extras,
    profile: user,
    library,
    quantity,
  } = useContent();
  const { options, update, saving, loading, error } = usePreferences();
  const { entryStyles } = useConfig();
  const { colors: c } = useTheme();
  const recipes = useRecipes();
  const [swapping, choose] = useState<string>();
  const [limit, more] = useState(5);
  const today = Utils.localDayKey(date) === Utils.today().key;
  const title = today ? t.meals : t.planned;
  if (kind === "exercise") return null;
  if (!profile || !plan)
    return kind ? null : (
      <Section title={title}>
        <Box>
          <ActionRow
            icon="Cloche"
            label={profile ? user.edit : copy.choose}
            detail={
              !profile
                ? t.pick
                : profile.modes?.[profile.plan] === "off"
                  ? onboarding.setTargets
                  : t.missing
            }
            onPress={() => router.push(profile ? "/user/edit" : "/user/plan")}
          />
        </Box>
      </Section>
    );
  if (profile.choices?.allergies === "yes" || profile.choices?.diet === "other")
    return kind ? null : (
      <Section title={title}>
        <Box>
          <ActionRow
            icon="Book"
            label={library.title}
            detail={t.blocked}
            onPress={() => router.navigate("/discover")}
          />
        </Box>
      </Section>
    );
  if (loading)
    return kind ? (
      <Spinner />
    ) : (
      <Section title={title}>
        <Spinner />
      </Section>
    );
  const renderSlot = (slot: MealSlot) => {
    const [type, , , kcal] = slot;
    const alternatives = PlanningService.meals(profile, plan, slot, date.getDate(), recipes);
    const key = [profile.plan, date.getDate(), type].join("/");
    const original = alternatives.find((r) => r.id === options.swaps[key]) ?? alternatives[0];
    if (!original)
      return kind ? null : (
        <Box key={type}>
          <ActionRow
            icon="Cloche"
            label={log.kinds[type]}
            detail={t.noMeal}
            onPress={() => router.navigate("/discover")}
          />
        </Box>
      );
    const meal = PlanningService.portion(original, kcal);
    const tone = entryStyles[type].tone;
    const active = swapping === key;
    const logged = entries.some(
      (e) => e.kind === type && (e.name === meal.name || ContentService.matchesRecipe(meal.id, e.name)),
    );
    const add = () => (open ?? openEditor)({ kind: type, named: true, defaults: meal.defaults });
    const swap = async (next?: Recipe) => {
      const swaps = { ...options.swaps };
      if (next) swaps[key] = next.id;
      else delete swaps[key];
      if (await update({ swaps })) choose(undefined);
    };
    return (
      <PlanCard key={key} highlight={kind ? tone : undefined}>
        <View style={styles.row}>
          <CustomText style={[styles.heading, { color: c[tone] }]}>
            {kind ? t.plannedMeal : log.kinds[type]}
          </CustomText>
          <CustomText style={{ color: c.secondaryText }}>
            {[0, 6].includes(date.getDay()) ? slot[2] : slot[1]}
          </CustomText>
        </View>
        <FilterResults criteria={[meal.id, kcal]}>
          <CustomPressable
            style={styles.row}
            onPress={
              kind
                ? add
                : () =>
                    router.push({
                      pathname: "/recipe/[id]",
                      params: { id: meal.id, slot: type, portion: String(kcal) },
                    })
            }
          >
            <Image source={meal.images[0]} style={styles.photo} />
            <View style={{ flex: 1, gap: 5 }}>
              <CustomText style={{ fontWeight: "600" }}>{meal.name}</CustomText>
              <CustomText style={{ fontSize: 14, color: c.secondaryText }}>
                {copy.meal(kcal, meal.defaults.protein)}
              </CustomText>
              <CustomText style={{ fontSize: 13, color: c.secondaryText }}>
                {t.portion(kcal / original.defaults.value)}
              </CustomText>
            </View>
            <Icons.ArrowRight color={c.secondaryText} size={18} />
          </CustomPressable>
        </FilterResults>
        <View style={styles.row}>
          {!kind && (
            <Button
              appearance="secondary"
              tone={tone}
              icon="Search"
              selected={active}
              onPress={() => {
                choose(active ? undefined : key);
                more(5);
              }}
            >
              {t.swap}
            </Button>
          )}
          <Button
            pressableStyle={{ flex: 1 }}
            appearance={logged ? "secondary" : "solid"}
            tone={tone}
            icon={logged ? "Check" : "Plus"}
            onPress={add}
          >
            {logged ? log.addAgain(meal.name) : library.log}
          </Button>
        </View>
        {!kind && (
          <Reveal open={active}>
            <CustomText style={{ fontWeight: "600", fontSize: 17 }}>{t.alternative}</CustomText>
            {alternatives
              .filter((r) => r.id !== meal.id)
              .slice(0, limit)
              .map((r) => (
                <CustomPressable
                  disabled={saving}
                  accessibilityLabel={t.replace(log.kinds[type]) + " · " + r.name}
                  key={r.id}
                  style={styles.row}
                  onPress={() => void swap(r)}
                >
                  <Image source={r.images[0]} style={styles.thumb} />
                  <View style={{ flex: 1 }}>
                    <CustomText>{r.name}</CustomText>
                    <CustomText style={{ color: c.secondaryText, fontSize: 13 }}>
                      {r.duration} · {t.portion(kcal / r.defaults.value)}
                    </CustomText>
                  </View>
                  <Icons.Plus color={c[tone]} size={20} />
                </CustomPressable>
              ))}
            {saving && <Spinner />}
            {error && <CustomText accessibilityRole="alert">{extras.error}</CustomText>}
            {limit < alternatives.length - 1 && (
              <Button appearance="quiet" onPress={() => more(limit + 5)}>
                {extras.more}
              </Button>
            )}
            {options.swaps[key] && (
              <Button disabled={saving} appearance="secondary" onPress={() => void swap()}>
                {t.reset}
              </Button>
            )}
          </Reveal>
        )}
      </PlanCard>
    );
  };
  if (kind) return <>{plan.schedule.filter((s) => s[0] === kind).map(renderSlot)}</>;
  return (
    <Section title={title}>
      <CustomText style={{ color: c.secondaryText }}>
        {plan.range
          ? plan.range.map((value) => quantity(value, "calories")).join(" – ")
          : copy.calories(plan.calories)}
      </CustomText>
      {plan.schedule.length ? (
        plan.schedule.map(renderSlot)
      ) : (
        <Box>
          <ActionRow
            icon="Book"
            label={library.title}
            detail={t.noMeal}
            onPress={() => router.navigate("/discover")}
          />
        </Box>
      )}
      <CustomText style={{ color: c.secondaryText, fontSize: 13 }}>
        {t.review} {t.repeat}
      </CustomText>
    </Section>
  );
};
const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 10, alignItems: "center" },
  heading: { flex: 1, fontSize: 17, fontWeight: "600" },
  photo: { width: 72, height: 72, borderRadius: 14 },
  thumb: { width: 44, height: 44, borderRadius: 9 },
});
