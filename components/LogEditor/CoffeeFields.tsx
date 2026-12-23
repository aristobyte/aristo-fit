import { View, StyleSheet } from "react-native";
import { Icons } from "@/icons";
import { Constants } from "@/services";
import { useContent, useTheme, type useLogEditor } from "@/hooks";
import { Box } from "../Box";
import { Button, CustomPressable, CustomText, Spinner, Reveal, FilterResults } from "../ui";

export function CoffeeFields({
  form,
  dismiss,
  confirmRemoval,
}: {
  form: ReturnType<typeof useLogEditor>;
  dismiss: () => void;
  confirmRemoval: () => void;
}) {
  const { coffee, log, common } = useContent();
  const { colors } = useTheme();
  const serving = form.coffee;
  const hasMilk = serving.milkPercent > 0;
  return (
    <Box>
      <CustomText>{coffee.size}</CustomText>
      <View style={styles.options} accessibilityRole="radiogroup">
        {Constants.Coffee.sizes.map((ml) => (
          <Button
            key={ml}
            selected={serving.ml === ml}
            tone="gold"
            appearance={serving.ml === ml ? "solid" : "secondary"}
            disabled={form.busy}
            onPress={() => form.setCoffee({ ...serving, ml })}
          >
            {log.water(ml)}
          </Button>
        ))}
      </View>
      <CustomPressable
        accessibilityRole="checkbox"
        accessibilityLabel={coffee.milk}
        accessibilityState={{ checked: hasMilk, disabled: form.busy }}
        disabled={form.busy}
        animate={false}
        style={styles.checkbox}
        onPress={() =>
          form.setCoffee({
            ...serving,
            milkPercent: hasMilk ? 0 : Constants.Coffee.defaultMilkShare,
          })
        }
      >
        <View
          style={[
            styles.check,
            { borderColor: colors.gold, backgroundColor: hasMilk ? colors.gold : colors.surface },
          ]}
        >
          {hasMilk && <Icons.Check color={colors.surface} size={18} />}
        </View>
        <CustomText>{coffee.milk}</CustomText>
      </CustomPressable>
      <Reveal open={hasMilk}>
        <CustomText>{coffee.share}</CustomText>
        <View style={styles.options} accessibilityRole="radiogroup">
          {Constants.Coffee.milkShares.map((milkPercent) => (
            <Button
              key={milkPercent}
              selected={serving.milkPercent === milkPercent}
              tone="gold"
              appearance={serving.milkPercent === milkPercent ? "solid" : "secondary"}
              disabled={form.busy}
              onPress={() => form.setCoffee({ ...serving, milkPercent })}
            >
              {milkPercent}%
            </Button>
          ))}
        </View>
      </Reveal>
      <FilterResults criteria={[form.coffeeCalories]}>
        <CustomText style={{ fontSize: 23, fontWeight: "600" }}>
          {coffee.estimated} {log.calories(form.coffeeCalories)}
        </CustomText>
      </FilterResults>
      <CustomText style={{ color: colors.secondaryText }}>{coffee.hint}</CustomText>
      {form.busy && <Spinner />}
      {!!form.error && <CustomText accessibilityRole="alert">{form.error}</CustomText>}
      <View style={styles.options}>
        <Button appearance="quiet" disabled={form.busy} onPress={dismiss}>
          {common.cancel}
        </Button>
        <Button tone="gold" disabled={form.busy} onPress={() => form.saveEntry(dismiss)}>
          {form.busy ? log.editor.working : common.save}
        </Button>
      </View>
      {form.canRemove && (
        <Button appearance="danger" disabled={form.busy} onPress={confirmRemoval}>
          {log.editor.removeEntry}
        </Button>
      )}
    </Box>
  );
}
const styles = StyleSheet.create({
  options: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  checkbox: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 44 },
  check: {
    width: 24,
    height: 24,
    borderRadius: 5,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
