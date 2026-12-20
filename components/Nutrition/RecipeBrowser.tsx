import { FilterResults } from "../ui/Motion";
import { EmptyState } from "../EmptyState";
import { useRouter } from "expo-router";
import { OriginLabel, Templates } from "../Templates";
import { usePreferences } from "@/context";
import type { Recipe } from "@/types";
import { Icons } from "@/icons";
import { useState } from "react";
import { Image, ScrollView, StyleSheet, View } from "react-native";

import { PlanningService, Constants, Utils } from "@/services";
import { createThemedStyles, useTheme, useLogView, useContent, useConfig, useRecipes } from "@/hooks";
import { Box } from "../Box";
import { Button, CustomInput, CustomPressable, CustomText, Section } from "../ui";

export const RecipeDetails = ({
  id,
  slot,
  portion,
}: {
  id: string;
  slot?: string;
  portion?: number;
}) => {
  const meal = useRecipes().find((item) => item.id === id);
  const { extras, diary } = useContent();
  return meal ? (
    <RecipeContent
      key={id}
      meal={
        portion && Number.isFinite(portion) && portion > 0 && portion <= 7000
          ? PlanningService.portion(meal, portion)
          : meal
      }
      slot={slot}
    />
  ) : (
    <EmptyState scene="search" title={diary.search} detail={extras.noMatches} />
  );
};
const RecipeContent = ({ meal, slot }: { meal: Recipe; slot?: string }) => {
  const { colors } = useTheme();
  const styles = useStyles();
  const { quantity, library, nutrition, extras: copy } = useContent();
  const { options, toggle, update, saving, error, operation } = usePreferences();
  const saved = options.favourites.includes(meal.id);
  const added = options.shopping.includes(meal.id);
  const { logMeals, nutrientKeys, entryStyles } = useConfig();
  const { openEditor } = useLogView();
  const [width, setWidth] = useState(0);
  const [checked, setChecked] = useState<string[]>([]);
  const { name, defaults } = meal;
  const kind = logMeals.find((key) => key === slot) ?? meal.kind;
  return (
    <Section title={name}>
      <View style={styles.toolbar}>
        <OriginLabel />
        <Button
          icon="Heart"
          selected={saved}
          busy={operation === "favourites"}
          appearance={saved ? "secondary" : "solid"}
          disabled={saving}
          onPress={() => toggle("favourites", meal.id)}
        >
          {saved ? copy.unsave : copy.save}
        </Button>
      </View>
      {error && <CustomText accessibilityRole="alert">{copy.error}</CustomText>}
      <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
          {meal.images.map((image, index) => (
            <Image
              key={index}
              source={image}
              accessibilityLabel={name}
              style={[styles.photo, { width, height: width }]}
            />
          ))}
        </ScrollView>
      </View>
      <Box>
        <CustomText style={styles.title}>{library.serving(meal.duration, defaults.value)}</CustomText>
        <View style={styles.grid}>
          {nutrientKeys.map((key) => (
            <View key={key}>
              <CustomText style={styles.meta}>{nutrition.nutrients[key]}</CustomText>
              <CustomText style={styles.title}>{quantity(defaults[key], key)}</CustomText>
            </View>
          ))}
        </View>
        <CustomText style={styles.meta}>{library.estimates}</CustomText>
        <Button
          icon="CirclePlus"
          tone={entryStyles[kind].tone}
          onPress={() => openEditor({ kind, named: true, defaults })}
        >
          {library.log}
        </Button>
      </Box>
      <Section title={library.shopping}>
        <Box>
          <Button
            icon={added ? "Check" : "CheckList"}
            selected={added}
            busy={operation === "shopping"}
            tone="mint"
            appearance={added ? "solid" : "secondary"}
            disabled={saving}
            onPress={() => {
              const shoppingPortions = { ...options.shoppingPortions };
              if (added) delete shoppingPortions[meal.id];
              else shoppingPortions[meal.id] = defaults.value;
              void update({
                shopping: added
                  ? options.shopping.filter((id) => id !== meal.id)
                  : [...options.shopping, meal.id],
                shoppingPortions,
              });
            }}
          >
            {added ? copy.removeList : copy.addList}
          </Button>
          <CustomText style={styles.meta}>{library.instructions}</CustomText>
          {meal.ingredients.map(({ key, label, grams }) => {
            const done = checked.includes(key);
            return (
              <CustomPressable
                key={key}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: done }}
                style={styles.row}
                onPress={() =>
                  setChecked(done ? checked.filter((item) => item !== key) : [...checked, key])
                }
              >
                {done ? (
                  <Icons.Check color={colors.accent} size={20} />
                ) : (
                  <Icons.Circle color={colors.accent} size={20} />
                )}
                <CustomText style={[styles.flex, done && styles.done]}>{label}</CustomText>
                <CustomText>{nutrition.grams(grams)}</CustomText>
              </CustomPressable>
            );
          })}
        </Box>
      </Section>
      <Section title={library.cook}>
        <Box>
          {meal.steps.map((step, index) => (
            <View style={styles.row} key={step}>
              <CustomText style={styles.stepNumber}>{index + 1}</CustomText>
              <CustomText style={styles.flex}>{step}</CustomText>
            </View>
          ))}
          {meal.safety && <CustomText style={styles.meta}>{meal.safety}</CustomText>}
        </Box>
      </Section>
    </Section>
  );
};

export const RecipeBrowser = ({
  savedOnly = false,
  initialType,
}: {
  savedOnly?: boolean;
  initialType?: string;
}) => {
  const { options } = usePreferences();
  const { extras: copy } = useContent();
  const [saved, showSaved] = useState(savedOnly);
  const [quickOverride, setQuick] = useState<boolean>();
  const quick = quickOverride ?? (options.quick && !savedOnly && !initialType);
  const [limit, setLimit] = useState<number>(Constants.RECIPE_PAGE_SIZE);
  const reset = () => setLimit(Constants.RECIPE_PAGE_SIZE);
  const styles = useStyles();
  const { colors } = useTheme();
  const router = useRouter();
  const { library, log, training, plan, diary } = useContent();
  const recipes = useRecipes();
  const { logMeals } = useConfig();
  const [category, choose] = useState<string>(logMeals.find((key) => key === initialType) ?? "all");
  const [query, search] = useState("");
  const filtered = query.trim() ? Utils.filterRecipes(recipes, "all", query) : recipes;
  const matches = filtered.filter(
    (meal) =>
      Utils.matchesMeal(meal.kind, category) &&
      (!saved || options.favourites.includes(meal.id)) &&
      (!quick || meal.minutes <= 20),
  );
  const mine = options.templates.filter((t) => t.kind !== "exercise");
  const own =
    saved && !quick
      ? mine.filter(
          (t) =>
            (category === "all" || t.kind === category) &&
            t.name.toLowerCase().includes(query.trim().toLowerCase()),
        )
      : [];
  return (
    <Section title={savedOnly ? copy.favourites : library.title}>
      <View style={styles.searchBar}>
        <Icons.Search color={colors.secondaryText} size={19} />
        <CustomInput
          value={query}
          onChangeText={(text) => {
            search(text);
            reset();
          }}
          accessibilityLabel={library.search}
          placeholder={library.placeholder(recipes.length)}
          style={styles.search}
        />
      </View>
      <View style={styles.toolbar}>
        {!savedOnly && (
          <Button
            icon="Heart"
            selected={saved}
            appearance={saved ? "solid" : "secondary"}
            onPress={() => {
              if (!saved) setQuick(false);
              showSaved(!saved);
              reset();
            }}
          >
            {copy.savedCount(options.favourites.length + mine.length)}
          </Button>
        )}
        <Button
          icon="Clock"
          selected={quick}
          appearance={quick ? "solid" : "secondary"}
          onPress={() => {
            setQuick(!quick);
            reset();
          }}
        >
          {copy.quick}
        </Button>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {["all" as const, ...logMeals]
          .sort((a, b) => Number(b === initialType) - Number(a === initialType))
          .map((key) => {
            const active = key === category;
            return (
              <CustomPressable
                key={key}
                accessibilityState={{ selected: active }}
                style={[styles.chip, active && styles.active]}
                onPress={() => {
                  reset();
                  choose(key);
                }}
              >
                <CustomText style={active && styles.dark}>
                  {key === "all" ? training.all : log.kinds[key]}
                </CustomText>
              </CustomPressable>
            );
          })}
      </ScrollView>
      <CustomText style={styles.meta}>{copy.resultCount(matches.length + own.length)}</CustomText>
      <FilterResults criteria={[category, saved, quick, query]}>
        <Templates items={own} />
        <View style={styles.grid}>
          {matches.slice(0, limit).map((meal) => (
            <CustomPressable
              key={meal.id}
              onPress={() =>
                router.push({
                  pathname: "/recipe/[id]",
                  params: { id: meal.id, ...(category === "morningSnack" ? { slot: category } : {}) },
                })
              }
              accessibilityLabel={meal.name}
              style={({ pressed }) => [
                styles.card,
                options.compact && styles.listCard,
                pressed && styles.pressed,
              ]}
            >
              <View style={options.compact ? styles.thumbnail : styles.square}>
                <Image
                  source={meal.images[0]}
                  style={styles.cover}
                  resizeMethod="resize"
                  resizeMode="cover"
                />
              </View>
              <View style={[styles.caption, options.compact && styles.grow]}>
                <OriginLabel />
                <View style={styles.time}>
                  {options.favourites.includes(meal.id) && (
                    <Icons.Heart color={colors.accent} size={15} />
                  )}
                  <Icons.Clock size={15} color={colors.secondaryText} />
                  <CustomText style={styles.meta} numberOfLines={2}>
                    {meal.duration}
                  </CustomText>
                </View>
                <CustomText style={styles.title} numberOfLines={3}>
                  {meal.name}
                </CustomText>
                <CustomText style={styles.accent} numberOfLines={1}>
                  {plan.meal(meal.defaults.value, meal.defaults.protein)}
                </CustomText>
              </View>
            </CustomPressable>
          ))}
          {!matches.length &&
            !own.length &&
            (saved && !options.favourites.length && !mine.length ? (
              <EmptyState
                scene="food"
                title={diary.recipes}
                detail={copy.noFavourites}
                action={{
                  label: library.title,
                  onPress: () => {
                    if (savedOnly) router.push("/discover");
                    else {
                      showSaved(false);
                      search("");
                      setQuick(false);
                      reset();
                    }
                  },
                }}
              />
            ) : (
              <EmptyState
                scene="search"
                title={diary.search}
                detail={copy.noMatches}
                action={{
                  label: diary.reset,
                  onPress: () => {
                    search("");
                    setQuick(false);
                    choose("all");
                    reset();
                  },
                }}
              />
            ))}
        </View>
      </FilterResults>
      {limit < matches.length && (
        <Button
          appearance="secondary"
          animate
          onPress={() => setLimit(limit + Constants.RECIPE_PAGE_SIZE)}
        >
          {copy.more}
        </Button>
      )}
    </Section>
  );
};

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    grow: { flex: 1 },
    toolbar: {
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 6,
    },
    listCard: { width: "100%", flexDirection: "row", alignItems: "center" },
    thumbnail: { width: 96, height: 96, borderRadius: 12, overflow: "hidden" },
    square: { width: "100%", aspectRatio: 1, overflow: "hidden" },
    cover: { position: "absolute", top: 0, left: 0, width: "100%", height: "100%" },
    searchBar: {
      backgroundColor: colors.surface,
      borderRadius: Constants.CONTROL_RADIUS,
      flexDirection: "row",
      alignItems: "center",
      paddingLeft: 14,
    },
    search: {
      flex: 1,
      paddingHorizontal: 10,
      backgroundColor: colors.transparent,
    },
    time: {
      flexWrap: "wrap",
      flexDirection: "row",
      gap: 5,
      alignItems: "center",
    },

    chips: { gap: 8 },
    chip: {
      paddingHorizontal: 15,
      minHeight: Constants.MIN_TOUCH_SIZE,
      justifyContent: "center",
      borderRadius: 24,
      backgroundColor: colors.surface,
    },
    active: { backgroundColor: colors.text },
    dark: { color: colors.background },
    grid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
      rowGap: 14,
    },
    card: {
      width: "48.5%",
      borderRadius: 14,
      overflow: "hidden",
      backgroundColor: colors.surface,
    },
    pressed: { opacity: 0.75 },
    photo: {
      width: "100%",

      aspectRatio: 1,
      borderRadius: 12,
    },
    caption: { padding: 12, gap: 6 },
    title: { fontSize: 17, fontFamily: Constants.Fonts.SEMIBOLD },
    meta: { color: colors.secondaryText, fontSize: 14 },
    accent: { color: colors.accent, fontSize: 13 },
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      minHeight: Constants.MIN_TOUCH_SIZE,
    },
    flex: { flex: 1, lineHeight: 22 },
    stepNumber: { color: colors.accent, fontSize: 19, width: 22 },
    done: { color: colors.secondaryText, textDecorationLine: "line-through" },
  }),
);
