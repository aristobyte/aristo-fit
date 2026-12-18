import type { PlanType } from "@/types";
import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { Constants } from "@/services";
import { Icons } from "@/icons";
import { PlanIllustration } from "./PlanIllustration";
import { createThemedStyles, useTheme, useContent } from "@/hooks";
import { useProfileDetails } from "@/context";
import { Box } from "../Box";
import { Button, CustomPressable, CustomText, Section } from "../ui";

const AnswerGroup = ({ title, lines }: { title: string; lines: string[] }) => {
  const { colors } = useTheme();
  const styles = useStyles();
  const [expanded, toggle] = useState(false);
  return (
    <Box>
      <CustomPressable
        style={styles.row}
        accessibilityState={{ expanded }}
        onPress={() => toggle(!expanded)}
      >
        <CustomText style={styles.title}>{title}</CustomText>
        {expanded ? (
          <Icons.Minus color={colors.accent} size={17} />
        ) : (
          <Icons.Plus color={colors.accent} size={17} />
        )}
      </CustomPressable>
      {expanded &&
        lines.map((line) => (
          <CustomText key={line} style={styles.detail}>
            {line}
          </CustomText>
        ))}
    </Box>
  );
};

export const PlanCard = ({ selection }: { selection: { type: PlanType; calories?: number } }) => {
  const { colors } = useTheme();
  const styles = useStyles();
  const { plans, plan: copy } = useContent();
  const { title, description } = plans[selection.type];
  return (
    <CustomPressable
      accessibilityLabel={title}
      accessibilityHint={copy.open}
      onPress={() => router.push("/user/plan")}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <PlanIllustration type={selection.type} />
      <View style={styles.summary}>
        <CustomText style={styles.title}>{title}</CustomText>
        <CustomText style={styles.detail}>{description}</CustomText>
        {selection.calories != null && (
          <CustomText style={styles.accent}>{copy.calories(selection.calories)}</CustomText>
        )}
      </View>
      <Icons.ArrowRight color={colors.secondaryText} size={20} />
    </CustomPressable>
  );
};

export const ProfilePlan = () => {
  const { colors } = useTheme();
  const styles = useStyles();
  const [weekend, setWeekend] = useState([0, 6].includes(new Date().getDay()));
  const { profile, plan, answers, sex, guidance } = useProfileDetails();
  const { plan: copy, router: titles, log } = useContent();
  if (!profile)
    return (
      <Section title={titles.plan}>
        <CustomPressable style={styles.card} onPress={() => router.push("/user/plan")}>
          <Icons.Flag color={colors.accent} size={40} />
          <View style={styles.summary}>
            <CustomText style={styles.title}>{copy.choose}</CustomText>
            <CustomText style={styles.detail}>{copy.empty}</CustomText>
          </View>
          <Icons.ArrowRight color={colors.secondaryText} size={20} />
        </CustomPressable>
      </Section>
    );
  return (
    <>
      <Section title={titles.plan}>
        <PlanCard selection={plan ?? { type: profile.plan }} />
        {plan && (
          <Box>
            <CustomText>{copy.macros(plan)}</CustomText>
            <CustomText>{copy.hydration(plan)}</CustomText>
          </Box>
        )}
      </Section>
      {profile.weight || profile.goal || profile.height || profile.age || profile.sex ? (
        <Section title={log.sections.measurements}>
          <Box>
            {profile.weight || profile.goal ? (
              <CustomText style={styles.title}>{copy.weight(profile.weight, profile.goal)}</CustomText>
            ) : null}
            {profile.age || profile.sex || profile.height ? (
              <CustomText>{copy.measurements(profile.age, sex, profile.height)}</CustomText>
            ) : null}
            {profile.weight && profile.height ? (
              <CustomText>{copy.bmi(profile.weight / (profile.height / 100) ** 2)}</CustomText>
            ) : null}
          </Box>
        </Section>
      ) : null}
      {plan && (
        <Section title={copy.schedule}>
          <Box>
            <View style={styles.row}>
              <Button appearance={weekend ? "quiet" : "solid"} onPress={() => setWeekend(false)}>
                {copy.weekdays}
              </Button>
              <Button appearance={weekend ? "solid" : "quiet"} onPress={() => setWeekend(true)}>
                {copy.weekends}
              </Button>
            </View>
            {plan.schedule.map(([name, weekday, weekendTime, calories, protein]) => (
              <View key={name} style={styles.slot}>
                <View style={styles.row}>
                  <CustomText style={styles.title}>{copy.meals[name]}</CustomText>
                  <CustomText style={styles.accent}>{weekend ? weekendTime : weekday}</CustomText>
                </View>
                <CustomText style={styles.detail}>{copy.meal(calories, protein)}</CustomText>
              </View>
            ))}
            <CustomText style={styles.detail}>{copy.note}</CustomText>
          </Box>
        </Section>
      )}
      {guidance.length > 0 && (
        <Section title={copy.guidance}>
          <Box>
            {guidance.map(([name, target]) => (
              <View key={name} style={styles.row}>
                <CustomText>{name}</CustomText>
                <CustomText style={styles.detail}>{target}</CustomText>
              </View>
            ))}
          </Box>
        </Section>
      )}
      {Object.keys(answers).length > 0 && (
        <Section title={copy.answers}>
          {Object.entries(answers).map(([title, lines]) => (
            <AnswerGroup key={title} title={title} lines={lines} />
          ))}
        </Section>
      )}
    </>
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
    accent: { color: colors.accent, fontFamily: Constants.Fonts.SEMIBOLD, fontSize: 17 },
    detail: { color: colors.secondaryText, fontSize: 15, lineHeight: 21 },
    slot: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12, gap: 4 },
  }),
);
