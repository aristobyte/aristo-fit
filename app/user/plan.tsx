import { router } from "expo-router";
import { StyleSheet } from "react-native";

import { Box, Button, CustomText, ScreenBody, Section, PlanIllustration } from "@/components";
import { Constants } from "@/services";
import { createThemedStyles, useContent } from "@/hooks";
import { Illustrations } from "@/illustrations";
import { useJourney, useSelection } from "@/context";

export default function PlanScreen() {
  const styles = useStyles();
  const { restart } = useJourney();
  const { plan, profile } = useSelection();
  const { plans, plan: copy, planner, quantity } = useContent();
  const goal = profile && plans[profile.plan];

  return (
    <ScreenBody>
      <Box style={styles.hero}>
        {profile ? <PlanIllustration type={profile.plan} /> : <Illustrations.EmptyScene scene="plan" />}
        <CustomText accessibilityRole="header" style={styles.title}>
          {goal?.title ?? copy.empty}
        </CustomText>
        <CustomText style={styles.description}>{goal?.description ?? copy.emptyDetail}</CustomText>
        <Button pressableStyle={styles.button} onPress={restart}>
          {goal ? copy.restart : copy.choose}
        </Button>
        {goal && <CustomText style={styles.description}>{copy.restartDetail}</CustomText>}
      </Box>
      {profile && (
        <Box>
          {plan?.range ? (
            <>
              <CustomText style={styles.title}>{planner.range}</CustomText>
              <CustomText>
                {quantity(plan.range[0], "calories")} – {quantity(plan.range[1], "calories")}
              </CustomText>
              {plan.automatic && <CustomText style={styles.description}>{planner.explain}</CustomText>}
            </>
          ) : (
            <CustomText>
              {profile.modes?.[profile.plan] === "off" ? copy.daily : planner.missing}
            </CustomText>
          )}
          <Button icon="User" appearance="secondary" onPress={() => router.push("/user/edit")}>
            {planner.edit}
          </Button>
          <Button icon="Dumbbell" onPress={() => router.push("/user/my-workout")}>
            {planner.my}
          </Button>
          {plan && (
            <Button icon="Cloche" appearance="secondary" onPress={() => router.navigate("/dashboard")}>
              {planner.showFood}
            </Button>
          )}
        </Box>
      )}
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
