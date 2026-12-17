import { useState } from "react";
import { Image, ScrollView, StyleSheet, View } from "react-native";

import { Colors } from "@/config";
import { categories, recipes, type Recipe } from "@/data/recipes";
import { useLogView } from "@/hooks";
import { nutrientKeys, nutrients } from "../../models/logEntry";
import { Box } from "../Box";
import {
  Button,
  CustomInput,
  CustomPressable,
  CustomText,
  Section,
} from "../ui";

function RecipeDetails({ meal, close }: { meal: Recipe; close: () => void }) {
  const { openEditor } = useLogView();
  const [width, setWidth] = useState(0);
  const [checked, setChecked] = useState<string[]>([]);
  const { name, defaults, kind } = meal;
  return (
    <Section title={name}>
      <Button appearance="outline" onPress={close}>
        Back to recipes
      </Button>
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
          1 serving · {meal.duration} · {defaults.value} kcal
        </CustomText>
        <View style={styles.grid}>
          {nutrientKeys.map((key) => (
            <View key={key}>
              <CustomText style={styles.meta}>{nutrients[key]}</CustomText>
              <CustomText style={styles.title}>{defaults[key]} g</CustomText>
            </View>
          ))}
        </View>
        <CustomText style={styles.meta}>
          Estimates vary by brand and portion.
        </CustomText>
        <Button onPress={() => openEditor({ kind, named: true, defaults })}>
          Log this meal
        </Button>
      </Box>
      <Section title="Shopping list">
        <Box>
          <CustomText style={styles.meta}>
            Weigh before cooking unless specified. Tap to tick off.
          </CustomText>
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
                <CustomText style={styles.tick}>{done ? "✓" : "○"}</CustomText>
                <CustomText style={[styles.flex, done && styles.done]}>
                  {label}
                </CustomText>
                <CustomText>{grams} g</CustomText>
              </CustomPressable>
            );
          })}
        </Box>
      </Section>
      <Section title="How to cook">
        <Box>
          {meal.steps.map((step, index) => (
            <View style={styles.row} key={step}>
              <CustomText style={styles.tick}>{index + 1}</CustomText>
              <CustomText style={styles.flex}>{step}</CustomText>
            </View>
          ))}
          {meal.safety && (
            <CustomText style={styles.meta}>{meal.safety}</CustomText>
          )}
        </Box>
      </Section>
      <Button appearance="outline" onPress={close}>
        Close recipe
      </Button>
    </Section>
  );
}

export function RecipeBrowser() {
  const { scrollToTop } = useLogView();
  const [selected, setSelected] = useState<Recipe>();
  function select(recipe?: Recipe) {
    scrollToTop();
    setSelected(recipe);
  }
  const [category, choose] = useState<Recipe["kind"]>("breakfast");
  const [query, search] = useState("");
  const term = query.trim().toLowerCase();
  const matches = recipes.filter((meal) =>
    term
      ? [meal.name, ...meal.ingredients.map((item) => item.label)].some(
          (text) => text.toLowerCase().includes(term),
        )
      : meal.kind === category,
  );

  if (selected)
    return <RecipeDetails meal={selected} close={() => select(undefined)} />;
  return (
    <Section title="Recipe library">
      <CustomInput
        value={query}
        onChangeText={search}
        accessibilityLabel="Search recipes"
        placeholder={`Search ${recipes.length} recipes or ingredients`}
        style={styles.search}
      />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
      >
        {(Object.keys(categories) as Recipe["kind"][]).map((key) => {
          const active = !term && key === category;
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
              <CustomText style={active && styles.dark}>
                {categories[key]}
              </CustomText>
            </CustomPressable>
          );
        })}
      </ScrollView>
      <View style={styles.grid}>
        {matches.map((meal) => (
          <CustomPressable
            key={meal.name}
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
                {meal.defaults.value} kcal · {meal.defaults.protein} g protein
              </CustomText>
            </View>
          </CustomPressable>
        ))}
        {!matches.length && (
          <CustomText>No matches. Try another ingredient.</CustomText>
        )}
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  search: { backgroundColor: Colors.PRIMARY_BRIGHT },
  chips: { gap: 8 },
  chip: {
    paddingHorizontal: 15,
    minHeight: 44,
    justifyContent: "center",
    borderRadius: 24,
    backgroundColor: Colors.PRIMARY_BRIGHT,
  },
  active: { backgroundColor: Colors.WHITE },
  dark: { color: Colors.PRIMARY },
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
    backgroundColor: Colors.PRIMARY_BRIGHT,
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
  title: { fontSize: 17, fontFamily: "SF-Semibold" },
  meta: { color: Colors.GREY, fontSize: 14 },
  accent: { color: "#ff9689", fontSize: 13 },
  row: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 44 },
  tick: { color: "#ff9689", fontSize: 19, width: 22 },
  flex: { flex: 1, lineHeight: 22 },
  done: { color: Colors.GREY, textDecorationLine: "line-through" },
});
