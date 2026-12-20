import { Spinner } from "./ui/Spinner";
import { EmptyState } from "./EmptyState";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Share, StyleSheet, View } from "react-native";
import { usePreferences } from "@/context";
import { useContent, useRecipes, useTheme } from "@/hooks";
import { Icons } from "@/icons";
import { PlanningService, Utils } from "@/services";
import { Button, CustomText, CustomPressable, Section } from "./ui";
import { Box } from "./Box";
export const ShoppingList = () => {
  const { options, loading, update, saving, error, toggle } = usePreferences();
  const router = useRouter();
  const { extras: copy, nutrition, common, diary, library } = useContent();
  const { colors } = useTheme();
  const meals = useRecipes()
    .filter((meal) => options.shopping.includes(meal.id))
    .map((meal) =>
      options.shoppingPortions[meal.id]
        ? PlanningService.portion(meal, options.shoppingPortions[meal.id])
        : meal,
    );
  const [checked, mark] = useState<string[]>([]);
  const items = Utils.shoppingList(meals);
  async function share() {
    try {
      await Share.share({
        message: [
          copy.shopping,
          ...items.map(
            (item) =>
              (checked.includes(item.key) ? "✓ " : "◻ ") +
              item.label +
              " · " +
              nutrition.grams(item.grams),
          ),
        ].join("\n"),
      });
    } catch {
      Alert.alert(copy.unable);
    }
  }
  return (
    <Section title={copy.shopping}>
      {loading ? (
        <Spinner />
      ) : meals.length ? (
        <CustomText>{copy.listHint}</CustomText>
      ) : (
        !saving && (
          <EmptyState
            scene="basket"
            title={diary.shopping}
            detail={copy.listHint}
            action={{ label: library.title, onPress: () => router.push("/discover") }}
          />
        )
      )}
      {error && <CustomText accessibilityRole="alert">{copy.error}</CustomText>}
      {meals.length > 0 && (
        <>
          <Box>
            {meals.map((meal) => (
              <View key={meal.id} style={styles.row}>
                <CustomText style={styles.label}>{meal.name}</CustomText>
                <Button
                  appearance="danger"
                  accessibilityLabel={copy.removeList + " · " + meal.name}
                  disabled={saving}
                  onPress={() => {
                    mark([]);
                    toggle("shopping", meal.id);
                  }}
                />
              </View>
            ))}
          </Box>
          <Button onPress={share}>{copy.shareList}</Button>
          <Box>
            {items.map(({ label, key, grams }) => {
              const done = checked.includes(key);
              return (
                <CustomPressable
                  key={key}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: done }}
                  style={styles.row}
                  onPress={() => mark(done ? checked.filter((k) => k !== key) : [...checked, key])}
                >
                  {done ? (
                    <Icons.Check color={colors.accent} size={20} />
                  ) : (
                    <Icons.Circle color={colors.secondaryText} size={20} />
                  )}
                  <CustomText style={[styles.label, done && styles.done]}>{label}</CustomText>
                  <CustomText>{nutrition.grams(grams)}</CustomText>
                </CustomPressable>
              );
            })}
          </Box>
          <Button
            disabled={saving}
            appearance="danger"
            onPress={() =>
              Alert.alert(copy.clearList, copy.clearPrompt, [
                { text: common.cancel, style: "cancel" },
                {
                  text: copy.clear,
                  style: "destructive",
                  onPress: () => {
                    mark([]);
                    void update({ shopping: [], shoppingPortions: {} });
                  },
                },
              ])
            }
          >
            {copy.clearList}
          </Button>
        </>
      )}
    </Section>
  );
};
const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 44 },
  label: { flex: 1 },
  done: { opacity: 0.6, textDecorationLine: "line-through" },
});
