import { ActivityIndicator, StyleSheet, View } from "react-native";
import { useContent, useTheme } from "@/hooks";
import { Icons } from "@/icons";
import { Constants, ThemeService } from "@/services";
import { CustomPressable as Pressable, CustomText, Section } from "../ui";

export const ThemePicker = () => {
  const { settings } = useContent();
  const { mode, colors, changeTheme, saving, error } = useTheme();
  return (
    <Section title={settings.theme}>
      <View accessibilityRole="radiogroup" style={styles.row}>
        {Object.values(Constants.Themes).map((option) => {
          const preview = ThemeService.palettes[option];
          const selected = mode === option;
          return (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityLabel={settings.themes[option]}
              accessibilityState={{ checked: selected, disabled: saving, busy: saving }}
              disabled={saving}
              onPress={() => void changeTheme(option)}
              style={[
                styles.option,
                {
                  backgroundColor: preview.surface,
                  borderColor: selected ? colors.accent : colors.border,
                },
              ]}
            >
              <CustomText style={{ color: preview.text }}>{settings.themes[option]}</CustomText>
              {selected &&
                (saving ? (
                  <ActivityIndicator color={preview.accent} />
                ) : (
                  <Icons.Check color={preview.accent} size={20} />
                ))}
            </Pressable>
          );
        })}
      </View>
      {error && <CustomText accessibilityRole="alert">{settings.themeError}</CustomText>}
    </Section>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 12 },
  option: {
    flex: 1,
    minHeight: 56,
    borderWidth: 2,
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
});
