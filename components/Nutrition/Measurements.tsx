import { StyleSheet, View } from "react-native";
import { usePreferences, useProfileDetails } from "@/context";
import { createThemedStyles, useContent, useTheme } from "@/hooks";
import { Box } from "../Box";

import { CustomPressable, CustomText, Section } from "../ui";
import { router } from "expo-router";
import { Constants } from "@/constants";
import { Icons } from "@/icons";

export const Measurements = () => {
  const { profile, sex } = useProfileDetails();
  const { options } = usePreferences();
  const { profile: copy, plan, about, units } = useContent();
  const { colors } = useTheme();
  const styles = useStyles();
  const choices = profile ? profile.choices : options.details;
  const age = profile?.age || Number(choices?.age) || undefined;
  const height = profile?.height || Number(choices?.height) || undefined;
  const weight = profile?.weight || Number(choices?.weight) || undefined;
  const goal = profile?.goal || Number(choices?.goal) || undefined;
  const gender =
    sex ?? about.sex.options[choices?.sex as keyof typeof about.sex.options];
  const line = plan.measurements(age, gender, height);
  return (
    <Section title={copy.measurements}>
      <CustomPressable onPress={() => router.push("/user/edit")}>
        <Box style={styles.row}>
          <View style={styles.summary}>
            {weight || goal ? (
              <CustomText style={styles.title}>
                {plan.weight(weight, goal)}
              </CustomText>
            ) : null}
            {line ? <CustomText>{line}</CustomText> : null}
            {choices?.waist ? (
              <CustomText>
                {about.waist.label} · {choices.waist} {units.centimetres}
              </CustomText>
            ) : null}
            {weight && height ? (
              <CustomText style={styles.detail}>
                {plan.bmi(weight / (height / 100) ** 2)}
              </CustomText>
            ) : null}
            {!line && !weight && !goal && !choices?.waist && (
              <CustomText style={styles.detail}>
                {copy.addMeasurements}
              </CustomText>
            )}
          </View>
          <Icons.ArrowRight color={colors.secondaryText} size={20} />
        </Box>
      </CustomPressable>
    </Section>
  );
};

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      padding: 16,
      borderRadius: 16,
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      minHeight: 112,
    },
    summary: { flex: 1, gap: 6 },
    pressed: { opacity: 0.75 },
    title: { fontFamily: Constants.Fonts.SEMIBOLD, fontSize: 18 },
    row: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: 8,
    },
    accent: {
      color: colors.accent,
      fontFamily: Constants.Fonts.SEMIBOLD,
      fontSize: 17,
    },
    detail: { color: colors.secondaryText, fontSize: 15, lineHeight: 21 },
    slot: {
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingTop: 12,
      gap: 4,
    },
  }),
);
