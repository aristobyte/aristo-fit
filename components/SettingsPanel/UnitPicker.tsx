import { ActivityIndicator, View } from "react-native";
import { usePreferences } from "@/context";
import { useTheme, useConfig, useContent } from "@/hooks";
import { Box } from "../Box";
import { Section, Button, CustomText, Spinner } from "../ui";
export const UnitPicker = () => {
  const { options, update, saving, loading, operation } = usePreferences();
  const { colors } = useTheme();
  const { settings, nutrition, units } = useContent();
  const { nutrientKeys } = useConfig();
  const rows = [
    ["kilojoules", nutrition.energy, units.kilocalories, units.kilojoules],
    ...nutrientKeys.map(
      (key) => [`${key}Mg`, nutrition.nutrients[key], units.grams, units.milligrams] as const,
    ),
    ["litres", nutrition.water, units.millilitres, units.litres],
  ] as const;
  return (
    <Section title={settings.units}>
      <Box>
        {loading ? (
          <Spinner />
        ) : (
          rows.map(([key, label, base, alternate]) => (
            <View key={key} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <CustomText style={{ flex: 1 }}>{label}</CustomText>
              {operation === key && <ActivityIndicator color={colors.accent} />}
              {[base, alternate].map((symbol, index) => {
                const selected = options[key] === !!index;
                return (
                  <Button
                    key={symbol}
                    pressableStyle={{ minWidth: 72 }}
                    accessibilityLabel={label + " · " + symbol}
                    selected={selected}
                    appearance={selected ? "solid" : "secondary"}
                    disabled={saving}
                    onPress={() => {
                      if (!selected) void update({ [key]: !!index });
                    }}
                  >
                    {symbol}
                  </Button>
                );
              })}
            </View>
          ))
        )}
      </Box>
    </Section>
  );
};
