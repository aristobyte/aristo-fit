import { usePreferences } from "@/context";
import type { Recipe } from "@/types";
import { Icons } from "@/icons";
import { useState } from "react";
import { Image, ScrollView, StyleSheet, View } from "react-native";

import { Constants, Utils } from "@/services";
import {
  createThemedStyles,
  useTheme,
  useLogView,
  useContent,
  useConfig,
  useRecipes,
} from "@/hooks";
import { Box } from "../Box";
import {
  Button,
  CustomInput,
  CustomPressable,
  CustomText,
  Section,
} from "../ui";

const RecipeDetails = ({
  meal,
  close,
}: {
  meal: Recipe;
  close: () => void;
}) => {
  const { colors } = useTheme();
  const styles = useStyles();
  const { library, nutrition, extras: copy } = useContent();
  const { options, toggle, saving, error } = usePreferences();
  const saved = options.favourites.includes(meal.id);
  const added = options.shopping.includes(meal.id);
  const { nutrientKeys } = useConfig();
  const { openEditor } = useLogView();
  const [width, setWidth] = useState(0);
  const [checked, setChecked] = useState<string[]>([]);
  const { name, defaults, kind } = meal;
  return (
    <Section title={name}>
      <View style={styles.toolbar}>
        <Button appearance="quiet" pressableStyle={styles.back} onPress={close}>
          {library.back}
        </Button>
        <Button
          appearance={saved ? "secondary" : "solid"}
          disabled={saving}
          onPress={() => toggle("favourites", meal.id)}
        >
          {saved ? copy.unsave : copy.save}
        </Button>
      </View>
      {error && <CustomText accessibilityRole="alert">{copy.error}</CustomText>}
      <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
        >
          {meal.images.map((image, index) => (
            <Image
              key={index}
              source={image}
              accessibilityLabel={name}
              style={[styles.photo, { width }]}
            />
          ))}
        </ScrollView>
      </View>
      <Box>
        <CustomText style={styles.title}>
          {library.serving(meal.duration, defaults.value)}
        </CustomText>
        <View style={styles.grid}>
          {nutrientKeys.map((key) => (
            <View key={key}>
              <CustomText style={styles.meta}>
                {nutrition.nutrients[key]}
              </CustomText>
              <CustomText style={styles.title}>
                {nutrition.grams(defaults[key])}
              </CustomText>
            </View>
          ))}
        </View>
        <CustomText style={styles.meta}>{library.estimates}</CustomText>
        <Button onPress={() => openEditor({ kind, named: true, defaults })}>
          {library.log}
        </Button>
      </Box>
      <Section title={library.shopping}>
        <Box>
          <Button
            appearance="secondary"
            disabled={saving}
            onPress={() => toggle("shopping", meal.id)}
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
                  setChecked(
                    done
                      ? checked.filter((item) => item !== key)
                      : [...checked, key],
                  )
                }
              >
                {done ? (
                  <Icons.Check color={colors.accent} size={20} />
                ) : (
                  <Icons.Circle color={colors.accent} size={20} />
                )}
                <CustomText style={[styles.flex, done && styles.done]}>
                  {label}
                </CustomText>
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
          {meal.safety && (
            <CustomText style={styles.meta}>{meal.safety}</CustomText>
          )}
        </Box>
      </Section>
      <Button appearance="secondary" onPress={close}>
        {library.close}
      </Button>
    </Section>
  );
};

export const RecipeBrowser = ({
  savedOnly = false,
}: {
  savedOnly?: boolean;
}) => {
  const { options } = usePreferences();
  const { extras: copy } = useContent();
  const [saved, showSaved] = useState(savedOnly);
  const [quickOverride, setQuick] = useState<boolean>();
  const quick = quickOverride ?? (options.quick && !savedOnly);
  const [limit, setLimit] = useState<number>(Constants.RECIPE_PAGE_SIZE);
  const reset = () => setLimit(Constants.RECIPE_PAGE_SIZE);
  const styles = useStyles();
  const { colors } = useTheme();
  const { scrollToTop } = useLogView();
  const { library, categories, plan } = useContent();
  const recipes = useRecipes();
  const [selectedId, setSelected] = useState<Recipe["id"]>();
  const selected = recipes.find((meal) => meal.id === selectedId);
  const select = (recipe?: Recipe) => {
    scrollToTop();
    setSelected(recipe?.id);
  };
  const [category, choose] = useState<Recipe["kind"]>(
    Constants.EntryKinds.BREAKFAST,
  );
  const [query, search] = useState("");
  const filtered =
    saved && !query.trim()
      ? recipes
      : Utils.filterRecipes(recipes, category, query);
  const matches = filtered.filter(
    (meal) =>
      (!saved || options.favourites.includes(meal.id)) &&
      (!quick || meal.minutes <= 20),
  );
  if (selected)
    return <RecipeDetails meal={selected} close={() => select(undefined)} />;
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
            appearance={saved ? "solid" : "secondary"}
            onPress={() => {
              showSaved(!saved);
              reset();
            }}
          >
            {copy.savedCount(options.favourites.length)}
          </Button>
        )}
        <Button
          appearance={quick ? "solid" : "secondary"}
          onPress={() => {
            setQuick(!quick);
            reset();
          }}
        >
          {copy.quick}
        </Button>
      </View>
      {!saved && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
          {(Object.keys(categories) as Recipe["kind"][]).map((key) => {
            const active = !query.trim() && key === category;
            return (
              <CustomPressable
                key={key}
                accessibilityState={{ selected: active }}
                style={[styles.chip, active && styles.active]}
                onPress={() => {
                  reset();
                  choose(key);
                  search("");
                }}
              >
                <CustomText style={active && styles.dark}>
                  {categories[key]}
                </CustomText>
              </CustomPressable>
            );
          })}
        </ScrollView>
      )}
      <CustomText style={styles.meta}>
        {copy.resultCount(matches.length)}
      </CustomText>
      <View style={styles.grid}>
        {matches.slice(0, limit).map((meal) => (
          <CustomPressable
            key={meal.id}
            onPress={() => select(meal)}
            accessibilityLabel={meal.name}
            style={({ pressed }) => [
              styles.card,
              options.compact && styles.listCard,
              pressed && styles.pressed,
            ]}
          >
            <Image
              source={meal.images[0]}
              style={options.compact ? styles.thumbnail : styles.photo}
              resizeMethod="resize"
              resizeMode="cover"
            />
            <View style={[styles.caption, options.compact && styles.grow]}>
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
        {!matches.length && (
          <CustomText>
            {saved && !options.favourites.length
              ? copy.noFavourites
              : copy.noMatches}
          </CustomText>
        )}
      </View>
      {limit < matches.length && (
        <Button
          appearance="secondary"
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
    thumbnail: { width: 96, height: 96, borderRadius: 12 },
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
    back: { alignSelf: "flex-start", paddingHorizontal: 0 },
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
      height: "100%",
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
