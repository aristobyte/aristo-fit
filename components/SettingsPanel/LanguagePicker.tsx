import { StyleSheet } from "react-native";
import { usePreferences } from "@/context";
import { useContent, useTheme } from "@/hooks";
import { Constants } from "@/constants";
import { Icons } from "@/icons";
import { Box } from "../Box";
import { CustomPressable, CustomText, Section, Spinner } from "../ui";

export const LanguagePicker = () => {
  const { language, languages } = useContent();
  const { options, update, saving, operation } = usePreferences();
  const { colors } = useTheme();
  return (
    <Section title={language}>
      <Box>
        {Object.values(Constants.Locales).map((locale, index) => {
          const selected = options.locale === locale;
          return (
            <CustomPressable
              key={locale}
              accessibilityRole="radio"
              accessibilityLabel={languages[locale]}
              accessibilityState={{ checked: selected, disabled: saving, busy: operation === "locale" }}
              disabled={saving}
              onPress={() => {
                if (!selected) void update({ locale });
              }}
              style={[
                styles.row,
                { borderColor: colors.border, borderTopWidth: index ? StyleSheet.hairlineWidth : 0 },
              ]}
            >
              <CustomText style={{ flex: 1, color: selected ? colors.accent : colors.text }}>
                {languages[locale]}
              </CustomText>
              {selected &&
                (operation === "locale" ? <Spinner /> : <Icons.Check color={colors.accent} size={20} />)}
            </CustomPressable>
          );
        })}
      </Box>
    </Section>
  );
};
const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", minHeight: Constants.MIN_TOUCH_SIZE },
});
