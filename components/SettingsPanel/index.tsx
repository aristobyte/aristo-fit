import ExpoConstants from "expo-constants";
import { useState } from "react";
import { LanguagePicker } from "./LanguagePicker";
import { UnitPicker } from "./UnitPicker";

import { KitchenSection } from "../KitchenSection";
import { useRouter } from "expo-router";
import { ActivityIndicator, Alert, Linking, StyleSheet, Switch, View } from "react-native";
import { useContent, useUserData, useTheme } from "@/hooks";
import { usePreferences } from "@/context";
import { ExportService, Constants } from "@/services";
import { Icons } from "@/icons";
import { ThemePicker } from "./ThemePicker";
import { Box } from "../Box";
import { Spinner, ActionRow, Button, CustomPressable, CustomText, Section } from "../ui";

export const SettingsPanel = () => {
  const { appName, settings, profile, log, extras: copy, common } = useContent();
  const { options, update, saving, error, operation } = usePreferences();
  const { colors, saving: savingTheme } = useTheme();
  const router = useRouter();
  const { userData } = useUserData();
  async function website(url: string) {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert(copy.openWebsite, url);
    }
  }
  async function contact(feedback = false) {
    const body = feedback ? copy.feedbackBody(options.rating) : copy.body;
    try {
      await Linking.openURL(
        `mailto:${Constants.Company.email}?subject=${encodeURIComponent(feedback ? copy.feedback : copy.subject)}&body=${encodeURIComponent(body)}`,
      );
    } catch {
      Alert.alert(copy.mailFail);
    }
  }
  const [exporting, setExporting] = useState(false);
  async function exportData() {
    if (exporting) return;
    setExporting(true);
    try {
      await ExportService.exportData(copy.export);
    } catch {
      Alert.alert(copy.exportError);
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
          <CustomText style={{ color: colors.secondaryText }}>{copy.dataNotice}</CustomText>
          <ActionRow
            divider
            icon="Shield"
            label={copy.policy}
            onPress={() => void website(Constants.Company.privacy)}
          />
          <ActionRow
            divider
            icon="Book"
            label={copy.terms}
            onPress={() => void website(Constants.Company.terms)}
          />
          {exporting && <Spinner />}
          <ActionRow
            divider
            icon="Share"
            disabled={exporting || saving || savingTheme}
            label={copy.export}
            detail={copy.exportHint}
            onPress={() =>
              Alert.alert(copy.export, copy.exportPrompt, [
                { text: common.cancel, style: "cancel" },
                { text: copy.share, onPress: () => void exportData() },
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
            label={copy.supportSite}
            detail={Constants.Company.support}
            onPress={() => void website(Constants.Company.support)}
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
      <CustomText style={[styles.note, { color: colors.secondaryText }]}>
        {appName} · {ExpoConstants.expoConfig?.version} · AristoByte
      </CustomText>
    </>
  );
};
const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: Constants.MIN_TOUCH_SIZE },
  flex: { flex: 1 },
  note: { fontSize: 13, textAlign: "center" },
  star: { flex: 1, minHeight: Constants.MIN_TOUCH_SIZE, alignItems: "center", justifyContent: "center" },
});
