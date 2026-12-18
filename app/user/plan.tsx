import { StyleSheet, View } from "react-native";

import { Box, Button, CustomText, ScreenBody, Section, PlanIllustration } from "@/components";
import { Constants } from "@/services";
import { createThemedStyles, useTheme, useContent } from "@/hooks";
import { Icons } from "@/icons";
import { useJourney, useSelection } from "@/context";

export default function PlanScreen() {
  const { colors } = useTheme();
  const styles = useStyles();
  const { restart } = useJourney();
  const { plan, profile } = useSelection();
  const { plans, plan: copy } = useContent();
  const goal = profile && plans[profile.plan];

  return (
    <ScreenBody>
      <Box style={styles.hero}>
        {profile ? (
          <PlanIllustration type={profile.plan} />
        ) : (
          <View style={styles.empty}>
            <Icons.Flag size={54} color={colors.accent} />
          </View>
        )}
        <CustomText accessibilityRole="header" style={styles.title}>
          {goal?.title ?? copy.empty}
        </CustomText>
        <CustomText style={styles.description}>{goal?.description ?? copy.emptyDetail}</CustomText>
        <Button pressableStyle={styles.button} onPress={restart}>
          {goal ? copy.restart : copy.choose}
        </Button>
        {goal && <CustomText style={styles.description}>{copy.restartDetail}</CustomText>}
      </Box>
      {plan && (
        <Section title={copy.daily}>
          <Box>
            <CustomText>{copy.energy(plan)}</CustomText>
            <CustomText>{copy.carbs(plan)}</CustomText>
            <CustomText>{copy.water(plan)}</CustomText>
          </Box>
        </Section>
      )}
    </ScreenBody>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    hero: { borderRadius: 20, alignItems: "center", paddingVertical: 28, gap: 16 },
    empty: {
      width: 96,
      height: 96,
      borderRadius: 48,
      backgroundColor: colors.background,
      alignItems: "center",
      justifyContent: "center",
    },
    title: { fontSize: 26, fontFamily: Constants.Fonts.SEMIBOLD, textAlign: "center" },
    description: { color: colors.secondaryText, textAlign: "center", lineHeight: 22 },
    button: {
      minHeight: Constants.CONTROL_HEIGHT,
      alignSelf: "stretch",
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 14,
    },
  }),
);
