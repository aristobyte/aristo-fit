import { useState } from "react";
import { LanguagePicker } from "./LanguagePicker";
import { UnitPicker } from "./UnitPicker";

import { KitchenSection } from "../KitchenSection";
import { useRouter } from "expo-router";
import { ActivityIndicator, Alert, Linking, Share, StyleSheet, Switch, View } from "react-native";
import { useContent, useUserData, useTheme } from "@/hooks";
import { usePreferences } from "@/context";
import { databaseService, Constants } from "@/services";
import { Icons } from "@/icons";
import { ThemePicker } from "./ThemePicker";
import { Box } from "../Box";
import { Spinner, ActionRow, Button, CustomPressable, CustomText, Section } from "../ui";

export const SettingsPanel = () => {
  const { settings, profile, log, extras: copy, common } = useContent();
  const { options, update, saving, error, operation } = usePreferences();
  const { colors } = useTheme();
  const router = useRouter();
  const { userData } = useUserData();
  async function contact(feedback = false) {
    const body = feedback ? copy.feedbackBody(options.rating) : copy.body;
    try {
      await Linking.openURL(
        `mailto:info@aristobyte.com?subject=${encodeURIComponent(feedback ? copy.feedback : copy.subject)}&body=${encodeURIComponent(body)}`,
      );
    } catch {
      Alert.alert(copy.mailFail);
    }
  }
  const [exporting, setExporting] = useState(false);
  async function exportLog() {
    if (exporting) return;
    setExporting(true);
    try {
      const rows = await databaseService.readAll("daily_log");
      if (!rows.length) {
        Alert.alert(copy.emptyLog);
        return;
      }
      await Share.share({ title: copy.export, message: JSON.stringify(rows, null, 2) });
    } catch {
      Alert.alert(copy.unable);
    } finally {
      setExporting(false);
    }
  }
  return (
    <>
      <Section title={settings.personalise}>
        <Box>
          <ActionRow
            icon="User"
            label={settings.openProfile}
            detail={userData.displayName ? settings.profileDisplay(userData.displayName) : profile.title}
            onPress={() => router.push("/user")}
          />
          <ActionRow
            divider
            icon="Flag"
            label={copy.plan}
            detail={copy.planHint}
            onPress={() => router.push("/user/plan")}
          />
          <ActionRow
            divider
            icon="Dumbbell"
            label={settings.openWorkout}
            detail={log.sections.activity}
            onPress={() => router.navigate("/workout")}
          />
        </Box>
      </Section>
      <LanguagePicker />
      <ThemePicker />
      <UnitPicker />
      <KitchenSection />
      <Section title={copy.preferences}>
        <Box>
          {(["hideWeight", "hideActivity", "quick", "compact", "tabLabels"] as const).map((key) => {
            const title = key === "quick" ? copy.quickDefault : copy[key];
            return (
              <View style={styles.row} key={key}>
                <View style={styles.flex}>
                  <CustomText>{title}</CustomText>
                </View>
                {operation === key && <ActivityIndicator color={colors.accent} />}
                <Switch
                  accessibilityLabel={title}
                  disabled={saving}
                  value={options[key]}
                  trackColor={{ true: colors.accent, false: colors.border }}
                  onValueChange={(value) => void update({ [key]: value })}
                />
              </View>
            );
          })}
          {error && <CustomText accessibilityRole="alert">{copy.error}</CustomText>}
        </Box>
      </Section>
      <Section title={copy.privacy}>
        <Box>
          <View style={styles.row}>
            <Icons.Shield color={colors.accent} size={22} />
            <CustomText style={styles.flex}>{copy.local}</CustomText>
          </View>
          <CustomText style={{ color: colors.secondaryText }}>{copy.localHint}</CustomText>
          {exporting && <Spinner />}
          <ActionRow
            divider
            icon="Share"
            label={copy.export}
            detail={copy.exportHint}
            onPress={() =>
              Alert.alert(copy.export, copy.exportPrompt, [
                { text: common.cancel, style: "cancel" },
                { text: copy.share, onPress: () => void exportLog() },
              ])
            }
          />
        </Box>
      </Section>
      <Section title={settings.support}>
        <Box>
          <ActionRow
            icon="Mail"
            label={settings.contactSupportAgent}
            detail={settings.contactSupportAgentDetails}
            onPress={() => void contact()}
          />
          <ActionRow
            divider
            icon="Book"
            label={settings.browseHelpArticles}
            detail={settings.browseHelpArticlesDetails}
            onPress={() => router.push("/settings/help-articles")}
          />
          <ActionRow
            divider
            icon="Help"
            label={settings.FAQ}
            detail={settings.FAQDetails}
            onPress={() => router.push("/settings/faq")}
          />
        </Box>
      </Section>
      <Section title={copy.rate}>
        <Box>
          <View style={styles.row} accessibilityRole="radiogroup">
            {[1, 2, 3, 4, 5].map((n) => (
              <CustomPressable
                key={n}
                accessibilityRole="radio"
                accessibilityState={{ checked: options.rating === n }}
                accessibilityLabel={copy.rating(n)}
                disabled={saving}
                onPress={() => void update({ rating: n })}
                style={styles.star}
              >
                <Icons.Star size={30} color={options.rating >= n ? colors.accent : colors.outline} />
              </CustomPressable>
            ))}
          </View>
          <CustomText style={{ color: colors.secondaryText }}>{copy.ratingHint}</CustomText>
          {operation === "rating" && <Spinner />}
          {options.rating > 0 && <Button onPress={() => void contact(true)}>{copy.feedback}</Button>}
        </Box>
      </Section>
    </>
  );
};
const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: Constants.MIN_TOUCH_SIZE },
  flex: { flex: 1 },
  note: { fontSize: 13, marginTop: 4 },
  star: { flex: 1, minHeight: 44, alignItems: "center", justifyContent: "center" },
});
