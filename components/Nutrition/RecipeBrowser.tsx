import type { Recipe } from "@/types";
import { Icons } from "@/icons";
import { useState } from "react";
import { Image, ScrollView, StyleSheet, View } from "react-native";

import { Constants, Utils } from "@/services";
import { createThemedStyles, useTheme, useLogView, useContent, useConfig, useRecipes } from "@/hooks";
import { Box } from "../Box";
import { Button, CustomInput, CustomPressable, CustomText, Section } from "../ui";

const RecipeDetails = ({ meal, close }: { meal: Recipe; close: () => void }) => {
  const { colors } = useTheme();
  const styles = useStyles();
  const { library, nutrition } = useContent();
  const { nutrientKeys } = useConfig();
  const { openEditor } = useLogView();
  const [width, setWidth] = useState(0);
  const [checked, setChecked] = useState<string[]>([]);
  const { name, defaults, kind } = meal;
  return (
    <Section title={name}>
      <Button appearance="quiet" pressableStyle={styles.back} onPress={close}>
        {library.back}
      </Button>
      <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false}>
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
        <CustomText style={styles.title}>{library.serving(meal.duration, defaults.value)}</CustomText>
        <View style={styles.grid}>
          {nutrientKeys.map((key) => (
            <View key={key}>
              <CustomText style={styles.meta}>{nutrition.nutrients[key]}</CustomText>
              <CustomText style={styles.title}>{nutrition.grams(defaults[key])}</CustomText>
            </View>
          ))}
        </View>
        <CustomText style={styles.meta}>{library.estimates}</CustomText>
        <Button onPress={() => openEditor({ kind, named: true, defaults })}>{library.log}</Button>
      </Box>
      <Section title={library.shopping}>
        <Box>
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
      <Button appearance="secondary" onPress={close}>
        {library.close}
      </Button>
    </Section>
  );
};

export const RecipeBrowser = () => {
  const styles = useStyles();
  const { scrollToTop } = useLogView();
  const { library, categories, plan } = useContent();
  const recipes = useRecipes();
  const [selectedId, setSelected] = useState<Recipe["id"]>();
  const selected = recipes.find((meal) => meal.id === selectedId);
  const select = (recipe?: Recipe) => {
    scrollToTop();
    setSelected(recipe?.id);
  };
  const [category, choose] = useState<Recipe["kind"]>(Constants.EntryKinds.BREAKFAST);
  const [query, search] = useState("");
  const matches = Utils.filterRecipes(recipes, category, query);
  if (selected) return <RecipeDetails meal={selected} close={() => select(undefined)} />;
  return (
    <Section title={library.title}>
      <CustomInput
        value={query}
        onChangeText={search}
        accessibilityLabel={library.search}
        placeholder={library.placeholder(recipes.length)}
        style={styles.search}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {(Object.keys(categories) as Recipe["kind"][]).map((key) => {
          const active = !query.trim() && key === category;
          return (
            <CustomPressable
              key={key}
              accessibilityState={{ selected: active }}
              style={[styles.chip, active && styles.active]}
              onPress={() => {
                choose(key);
                search("");
              }}
            >
              <CustomText style={active && styles.dark}>{categories[key]}</CustomText>
            </CustomPressable>
          );
        })}
      </ScrollView>
      <View style={styles.grid}>
        {matches.map((meal) => (
          <CustomPressable
            key={meal.id}
            onPress={() => select(meal)}
            accessibilityLabel={meal.name}
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
          >
            <Image
              source={meal.images[0]}
              style={styles.photo}
              resizeMethod="resize"
              resizeMode="cover"
            />
            <View style={styles.caption}>
              <CustomText style={styles.meta} numberOfLines={1}>
                {meal.duration}
              </CustomText>
              <CustomText style={styles.title} numberOfLines={1}>
                {meal.name}
              </CustomText>
              <CustomText style={styles.accent} numberOfLines={1}>
                {plan.meal(meal.defaults.value, meal.defaults.protein)}
              </CustomText>
            </View>
          </CustomPressable>
        ))}
        {!matches.length && <CustomText>{library.empty}</CustomText>}
      </View>
    </Section>
  );
};

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    search: { backgroundColor: colors.surface },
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
      flex: 1,
      height: "100%",
      width: "100%",
      aspectRatio: 1,
      borderRadius: 12,
    },
    caption: { padding: 12, gap: 6 },
    title: { fontSize: 17, fontFamily: Constants.Fonts.SEMIBOLD },
    meta: { color: colors.secondaryText, fontSize: 14 },
    accent: { color: colors.accent, fontSize: 13 },
    row: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: Constants.MIN_TOUCH_SIZE },
    flex: { flex: 1, lineHeight: 22 },
    stepNumber: { color: colors.accent, fontSize: 19, width: 22 },
    done: { color: colors.secondaryText, textDecorationLine: "line-through" },
  }),
);
