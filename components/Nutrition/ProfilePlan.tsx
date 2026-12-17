import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { Colors } from "@/config";
import { plan, profile } from "@/data/plan";
import { Box } from "../Box";
import { Button, CustomPressable, CustomText, Section } from "../ui";

function AnswerGroup({ title, lines }: { title: string; lines: string[] }) {
  const [expanded, toggle] = useState(false);
  return (
    <Box>
      <CustomPressable style={styles.row} accessibilityState={{ expanded }} onPress={() => toggle(!expanded)}>
        <CustomText style={styles.title}>{title}</CustomText>
        <CustomText style={styles.accent}>{expanded ? "−" : "+"}</CustomText>
      </CustomPressable>
      {expanded && lines.map(line => <CustomText key={line} style={styles.detail}>{line}</CustomText>)}
    </Box>
  );
}

export function ProfilePlan() {
  const [weekend, setWeekend] = useState([0, 6].includes(new Date().getDay()));
  if (!profile || !plan) return (
    <Section title="My plan">
      <Box><CustomText>No nutrition plan selected.</CustomText></Box>
    </Section>
  );
  return (
    <>
      <Section title="My plan">
        <Box>
          <CustomText style={styles.accent}>{plan.title}</CustomText>
          <CustomText style={styles.hero}>{plan.calories} kcal / day</CustomText>
          <CustomText style={styles.detail}>Same target on training and rest days. Include milk, oils and sauces.</CustomText>
          <CustomText>{plan.protein} g protein · {plan.carbs} g carbs · {plan.fat} g fat</CustomText>
          <CustomText>{plan.fibre}–35 g fibre · {plan.water / 1000} L plain water</CustomText>
          <CustomText style={styles.detail}>Review your average weight, waist, strength and energy after three weeks. Aim for roughly 0.25–0.5 kg loss per week.</CustomText>
        </Box>
      </Section>
      <Section title="Measurements">
        <Box>
          <CustomText style={styles.title}>{profile.weight} kg → {profile.goal} kg</CustomText>
          <CustomText>{profile.age} years · {profile.sex} · {profile.height} cm</CustomText>
          <CustomText>Starting BMI {(profile.weight / (profile.height / 100) ** 2).toFixed(1)}</CustomText>
          <CustomText style={styles.detail}>Waist, body fat and resting heart rate unrecorded.</CustomText>
        </Box>
      </Section>
      <Section title="Meal schedule">
        <Box>
          <View style={styles.row}>
            <Button appearance={weekend ? "dark" : "solid"} onPress={() => setWeekend(false)}>Weekdays</Button>
            <Button appearance={weekend ? "solid" : "dark"} onPress={() => setWeekend(true)}>Weekends</Button>
          </View>
          {plan.schedule.map(([name, weekday, weekendTime, calories, protein]) => (
            <View key={name} style={styles.slot}>
              <View style={styles.row}>
                <CustomText style={styles.title}>{name}</CustomText>
                <CustomText style={styles.accent}>{weekend ? weekendTime : weekday}</CustomText>
              </View>
              <CustomText style={styles.detail}>{calories} kcal · {protein} g protein</CustomText>
            </View>
          ))}
          <CustomText style={styles.detail}>Move the snack before training and dinner after it. On rest days dinner can shift to 18:00–20:00.</CustomText>
        </Box>
      </Section>
      <Section title="Daily guidelines">
        <Box>
          {plan.guidance.map(([name, target]) => (
            <View key={name} style={styles.row}>
              <CustomText>{name}</CustomText>
              <CustomText style={styles.detail}>{target}</CustomText>
            </View>
          ))}
          <CustomText style={styles.detail}>Salt and sodium express the same limit. Adjust fluids for sweat and activity.</CustomText>
        </Box>
      </Section>
      <Section title="My answers">
        {Object.entries(profile.answers).map(([title, lines]) => (
          <AnswerGroup key={title} title={title} lines={lines} />
        ))}
      </Section>
    </>
  );
}

const styles = StyleSheet.create({
  hero: { fontFamily: "SF-Semibold", fontSize: 32 },
  title: { fontFamily: "SF-Semibold", fontSize: 18 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 },
  accent: { color: "#ff9588", fontFamily: "SF-Semibold", fontSize: 17 },
  detail: { color: Colors.GREY, fontSize: 15, lineHeight: 21 },
  slot: { borderTopWidth: 1, borderTopColor: "#494b5b", paddingTop: 12, gap: 4 },
});
