import { StyleSheet, View } from "react-native";

import { Box } from "../../components/Box";
import { Button, CustomText, ScreenBody, Section } from "@/components/ui";
import { Colors } from "@/config";
import { planTypes } from "@/data/plan";
import { Icons } from "@/icons";
import { PlanIllustration } from "../../components/Nutrition/PlanIllustration";
import { useJourney, useSelection } from "../../context/JourneyContext";

export default function PlanScreen() {
  const { restart } = useJourney();
  const { plan, profile } = useSelection();
  const goal = profile && planTypes[profile.plan];

  return (
    <ScreenBody>
      <Box style={styles.hero}>
        {profile ? (
          <PlanIllustration type={profile.plan} />
        ) : (
          <View style={styles.empty}>
            <Icons.Flag size={54} color="#ff9588" />
          </View>
        )}
        <CustomText accessibilityRole="header" style={styles.title}>
          {goal?.title ?? "You haven’t chosen a plan yet"}
        </CustomText>
        <CustomText style={styles.description}>
          {goal?.description ?? "Pick a goal and personalise your plan in a few steps."}
        </CustomText>
        <Button pressableStyle={styles.button} onPress={restart}>
          {goal ? "Restart questionnaire" : "Choose a plan"}
        </Button>
        {goal && (
          <CustomText style={styles.description}>
            Your plan stays active until you finish a new one.
          </CustomText>
        )}
      </Box>
      {plan && (
        <Section title="Daily targets">
          <Box>
            <CustomText>
              {plan.calories} kcal · {plan.protein} g protein
            </CustomText>
            <CustomText>
              {plan.carbs} g carbohydrates · {plan.fat} g fat
            </CustomText>
            <CustomText>
              {plan.fibre} g fibre · {plan.water} ml water
            </CustomText>
          </Box>
        </Section>
      )}
    </ScreenBody>
  );
}

const styles = StyleSheet.create({
  hero: { borderRadius: 20, alignItems: "center", paddingVertical: 28, gap: 16 },
  empty: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.PRIMARY,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 26, fontFamily: "SF-Semibold", textAlign: "center" },
  description: { color: Colors.GREY, textAlign: "center", lineHeight: 22 },
  button: {
    minHeight: 48,
    alignSelf: "stretch",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
  },
});
