import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { Colors } from "@/config";
import { Icons } from "@/icons";
import { PlanIllustration } from "./PlanIllustration";
import { planTypes, type PlanType } from "@/data/plan";
import { useSelection } from "../../context/JourneyContext";
import { Box } from "../Box";
import { Button, CustomPressable, CustomText, Section } from "../ui";

function AnswerGroup({ title, lines }: { title: string; lines: string[] }) {
  const [expanded, toggle] = useState(false);
  return (
    <Box>
      <CustomPressable
        style={styles.row}
        accessibilityState={{ expanded }}
        onPress={() => toggle(!expanded)}
      >
        <CustomText style={styles.title}>{title}</CustomText>
        <CustomText style={styles.accent}>{expanded ? "−" : "+"}</CustomText>
      </CustomPressable>
      {expanded &&
        lines.map((line) => (
          <CustomText key={line} style={styles.detail}>
            {line}
          </CustomText>
        ))}
    </Box>
  );
}

export function PlanCard({
  selection,
}: {
  selection: { type: PlanType; title: string; description: string; calories?: number };
}) {
  return (
    <CustomPressable
      accessibilityLabel={selection.title}
      accessibilityHint="Open plan details"
      onPress={() => router.push("/user/plan")}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <PlanIllustration type={selection.type} />
      <View style={styles.summary}>
        <CustomText style={styles.title}>{selection.title}</CustomText>
        <CustomText style={styles.detail}>{selection.description}</CustomText>
        {selection.calories != null && (
          <CustomText style={styles.accent}>{selection.calories} kcal / day</CustomText>
        )}
      </View>
      <Icons.ArrowRight color={Colors.GREY} size={20} />
    </CustomPressable>
  );
}

export function ProfilePlan() {
  const [weekend, setWeekend] = useState([0, 6].includes(new Date().getDay()));
  const { profile, plan } = useSelection();
  if (!profile)
    return (
      <Section title="My plan">
        <CustomPressable style={styles.card} onPress={() => router.push("/user/plan")}>
          <Icons.Flag color={Colors.TINT} size={40} />
          <View style={styles.summary}>
            <CustomText style={styles.title}>Choose a plan</CustomText>
            <CustomText style={styles.detail}>You haven’t chosen a plan yet.</CustomText>
          </View>
          <Icons.ArrowRight color={Colors.GREY} size={20} />
        </CustomPressable>
      </Section>
    );
  return (
    <>
      <Section title="My plan">
        <PlanCard selection={plan ?? { type: profile.plan, ...planTypes[profile.plan] }} />
        {plan && (
          <Box>
            <CustomText>
              {plan.protein} g protein · {plan.carbs} g carbs · {plan.fat} g fat
            </CustomText>
            <CustomText>
              {plan.fibre} g fibre · {plan.water / 1000} L plain water
            </CustomText>
          </Box>
        )}
      </Section>
      {profile.weight || profile.goal || profile.height || profile.age || profile.sex ? (
        <Section title="Measurements">
          <Box>
            {profile.weight || profile.goal ? (
              <CustomText style={styles.title}>
                {profile.weight ? profile.weight + " kg" : "Goal"}
                {profile.goal ? " → " + profile.goal + " kg" : ""}
              </CustomText>
            ) : null}
            {profile.age || profile.sex || profile.height ? (
              <CustomText>
                {[
                  profile.age && profile.age + " years",
                  profile.sex,
                  profile.height && profile.height + " cm",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </CustomText>
            ) : null}
            {profile.weight && profile.height ? (
              <CustomText>
                Starting BMI {(profile.weight / (profile.height / 100) ** 2).toFixed(1)}
              </CustomText>
            ) : null}
          </Box>
        </Section>
      ) : null}
      {plan && (
        <Section title="Meal schedule">
          <Box>
            <View style={styles.row}>
              <Button appearance={weekend ? "dark" : "solid"} onPress={() => setWeekend(false)}>
                Weekdays
              </Button>
              <Button appearance={weekend ? "solid" : "dark"} onPress={() => setWeekend(true)}>
                Weekends
              </Button>
            </View>
            {plan.schedule.map(([name, weekday, weekendTime, calories, protein]) => (
              <View key={name} style={styles.slot}>
                <View style={styles.row}>
                  <CustomText style={styles.title}>{name}</CustomText>
                  <CustomText style={styles.accent}>{weekend ? weekendTime : weekday}</CustomText>
                </View>
                <CustomText style={styles.detail}>
                  {calories} kcal · {protein} g protein
                </CustomText>
              </View>
            ))}
            <CustomText style={styles.detail}>
              Move the snack before training and dinner after it. On rest days dinner can shift to
              18:00–20:00.
            </CustomText>
          </Box>
        </Section>
      )}
      {plan && plan.guidance.length > 0 && (
        <Section title="Daily guidelines">
          <Box>
            {plan.guidance.map(([name, target]) => (
              <View key={name} style={styles.row}>
                <CustomText>{name}</CustomText>
                <CustomText style={styles.detail}>{target}</CustomText>
              </View>
            ))}
          </Box>
        </Section>
      )}
      {Object.keys(profile.answers).length > 0 && (
        <Section title="My answers">
          {Object.entries(profile.answers).map(([title, lines]) => (
            <AnswerGroup key={title} title={title} lines={lines} />
          ))}
        </Section>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.PRIMARY_BRIGHT,
    padding: 16,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 112,
  },
  summary: { flex: 1, gap: 6 },
  pressed: { opacity: 0.75 },
  title: { fontFamily: "SF-Semibold", fontSize: 18 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
  },
  accent: { color: "#ff9588", fontFamily: "SF-Semibold", fontSize: 17 },
  detail: { color: Colors.GREY, fontSize: 15, lineHeight: 21 },
  slot: { borderTopWidth: 1, borderTopColor: "#494b5b", paddingTop: 12, gap: 4 },
});
