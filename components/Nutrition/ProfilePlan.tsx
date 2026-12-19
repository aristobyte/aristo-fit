import { Reveal, FilterResults } from "../ui/Motion";
import { EmptyState } from "../EmptyState";
import type { PlanType } from "@/types";
import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { Constants } from "@/services";
import { Icons } from "@/icons";
import { PlanIllustration } from "./PlanIllustration";
import { createThemedStyles, useTheme, useContent } from "@/hooks";
import { useProfileDetails, usePreferences } from "@/context";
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
        animate={false}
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
      <Reveal open={expanded}>
        {lines.map((line) => (
          <CustomText key={line} style={styles.detail}>
            {line}
          </CustomText>
        ))}
      </Reveal>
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
  const styles = useStyles();
  const [weekend, setWeekend] = useState([0, 6].includes(new Date().getDay()));
  const { profile, plan, answers, guidance } = useProfileDetails();
  const { plan: copy, router: titles } = useContent();
  if (!profile)
    return (
      <>
        <Measurements />
        <Section title={titles.plan}>
          <EmptyState
            scene="plan"
            title={copy.empty}
            detail={copy.emptyDetail}
            action={{ label: copy.choose, onPress: () => router.push("/user/plan") }}
          />
        </Section>
      </>
    );
  return (
    <>
      <Measurements />
      <Section title={titles.plan}>
        <PlanCard selection={plan ?? { type: profile.plan }} />
        {plan && (
          <Box>
            <CustomText>{copy.macros(plan)}</CustomText>
            <CustomText>{copy.hydration(plan)}</CustomText>
          </Box>
        )}
      </Section>
      {plan && (
        <Section title={copy.schedule}>
          <Box>
            <View style={styles.row}>
              <Button animate appearance={weekend ? "quiet" : "solid"} onPress={() => setWeekend(false)}>
                {copy.weekdays}
              </Button>
              <Button animate appearance={weekend ? "solid" : "quiet"} onPress={() => setWeekend(true)}>
                {copy.weekends}
              </Button>
            </View>
            <FilterResults criteria={[weekend]}>
              {plan.schedule.map(([name, weekday, weekendTime, calories, protein]) => (
                <View key={name} style={styles.slot}>
                  <View style={styles.row}>
                    <CustomText style={styles.title}>{copy.meals[name]}</CustomText>
                    <CustomText style={styles.accent}>{weekend ? weekendTime : weekday}</CustomText>
                  </View>
                  <CustomText style={styles.detail}>{copy.meal(calories, protein)}</CustomText>
                </View>
              ))}
            </FilterResults>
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

const Measurements = () => {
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
  const gender = sex ?? about.sex.options[choices?.sex as keyof typeof about.sex.options];
  const line = plan.measurements(age, gender, height);
  return (
    <Section title={copy.measurements}>
      <CustomPressable onPress={() => router.push("/user/edit")}>
        <Box style={styles.row}>
          <View style={styles.summary}>
            {weight || goal ? (
              <CustomText style={styles.title}>{plan.weight(weight, goal)}</CustomText>
            ) : null}
            {line ? <CustomText>{line}</CustomText> : null}
            {choices?.waist ? (
              <CustomText>
                {about.waist.label} · {choices.waist} {units.centimetres}
              </CustomText>
            ) : null}
            {weight && height ? (
              <CustomText style={styles.detail}>{plan.bmi(weight / (height / 100) ** 2)}</CustomText>
            ) : null}
            {!line && !weight && !goal && !choices?.waist && (
              <CustomText style={styles.detail}>{copy.addMeasurements}</CustomText>
            )}
          </View>
          <Icons.ArrowRight color={colors.secondaryText} size={20} />
        </Box>
      </CustomPressable>
    </Section>
  );
};
