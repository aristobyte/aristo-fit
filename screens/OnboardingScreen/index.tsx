import { useRef, useState } from "react";
import { Animated, PanResponder, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";

import { CustomText } from "@/components/ui";
import { buildProfile, goals, initialChoices, pages, targetFields, type Choices } from "@/data/journey";
import { planTypes, type PlanType } from "@/data/plan";
import { PlanIllustration } from "../../components/Nutrition/PlanIllustration";
import { useJourney } from "../../context/JourneyContext";
import { ChoiceField, Radio } from "./Choices";
import { styles } from "./styles";

const last = pages.length + 1;

export function OnboardingScreen() {
  const { profile, finish } = useJourney();
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [goal, setGoal] = useState<PlanType | undefined>(profile?.plan);
  const [values, setValues] = useState<Choices>(() => initialChoices(profile));
  const [withTargets, setWithTargets] = useState(!!profile?.targets);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const offset = useRef(new Animated.Value(0)).current;
  const page = pages[step - 1];
  const missing = withTargets && targetFields.some((field) => !values[field.key]);
  const disabled = busy || !goal || (step === last && missing);

  function slide(direction: number) {
    const next = step + direction;
    if (busy || next < 0 || next > last || (direction > 0 && !goal)) return;
    setStep(next);
    setReached(Math.max(reached, next));
    setFailed(false);
    offset.setValue(direction * 90);
    Animated.timing(offset, { toValue: 0, duration: 210, useNativeDriver: true }).start();
  }

  const swipe = PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, { dx, dy }) =>
      Math.abs(dx) > 16 && Math.abs(dx) > Math.abs(dy) * 2,
    onPanResponderRelease: (_, { dx }) => {
      if (Math.abs(dx) > 45) slide(dx < 0 ? 1 : -1);
    },
  });

  async function save(skip: boolean) {
    if (busy || (!skip && disabled)) return;
    setBusy(true);
    try {
      await finish(skip || !goal ? null : buildProfile(goal, values, withTargets, profile));
    } catch {
      setBusy(false);
      setFailed(true);
    }
  }

  function change(key: keyof Choices, value?: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="light" />
      <View style={styles.bar}>
        <CustomText style={styles.eyebrow}>
          ARISTO FIT / {step + 1} OF {last + 1}
        </CustomText>
        <Pressable
          style={styles.skip}
          accessibilityRole="button"
          disabled={busy}
          onPress={() => save(true)}
        >
          <CustomText>Skip</CustomText>
        </Pressable>
      </View>
      <Animated.View
        {...swipe.panHandlers}
        style={[styles.flex, { transform: [{ translateX: offset }] }]}
      >
        <ScrollView key={step} contentContainerStyle={styles.content}>
          {step === 0 ? (
            <>
              <CustomText accessibilityRole="header" style={styles.heading}>
                What’s your main goal?
              </CustomText>
              <CustomText style={styles.detail}>
                Choose a plan to start. You can change it later in your profile.
              </CustomText>
              {goals.map((type) => (
                <Radio
                  key={type}
                  label={planTypes[type].title}
                  selected={goal === type}
                  onPress={() => setGoal(type)}
                >
                  <PlanIllustration type={type} />
                  <View style={styles.copy}>
                    <CustomText style={styles.title}>{planTypes[type].title}</CustomText>
                    <CustomText style={styles.detail}>{planTypes[type].description}</CustomText>
                  </View>
                </Radio>
              ))}
            </>
          ) : step === last ? (
            <>
              <CustomText accessibilityRole="header" style={styles.heading}>
                Daily targets
              </CustomText>
              {goal && (
                <View style={styles.choice}>
                  <PlanIllustration type={goal} />
                  <View style={styles.copy}>
                    <CustomText style={styles.title}>{planTypes[goal].title}</CustomText>
                    <CustomText style={styles.detail}>{planTypes[goal].description}</CustomText>
                  </View>
                </View>
              )}
              <CustomText style={styles.detail}>
                Use targets you already know, or simply log meals. You can revisit these choices in My
                plan.
              </CustomText>
              <Radio
                label="Track without targets"
                selected={!withTargets}
                onPress={() => setWithTargets(false)}
              />
              <Radio
                label="Set my daily targets"
                selected={withTargets}
                onPress={() => setWithTargets(true)}
              />
              {withTargets &&
                targetFields.map((field) => (
                  <ChoiceField
                    key={field.key}
                    field={field}
                    value={values[field.key]}
                    change={(value) => change(field.key, value)}
                  />
                ))}
              {missing && (
                <CustomText style={styles.detail}>Select all six targets to finish.</CustomText>
              )}
            </>
          ) : (
            <>
              <CustomText accessibilityRole="header" style={styles.heading}>
                {page.title}
              </CustomText>
              <CustomText style={styles.detail}>{page.intro}</CustomText>
              {page.fields.map((field) => (
                <ChoiceField
                  key={field.key}
                  field={field}
                  value={values[field.key]}
                  change={(value) => change(field.key, value)}
                />
              ))}
            </>
          )}
        </ScrollView>
      </Animated.View>
      <View style={styles.footer}>
        {failed && (
          <CustomText accessibilityRole="alert" style={styles.problem}>
            Couldn’t save your choices. Please try again.
          </CustomText>
        )}
        <View accessible accessibilityLabel={`Step ${step + 1} of ${last + 1}`} style={styles.dots}>
          {Array.from({ length: last + 1 }, (_, index) => (
            <View
              key={index}
              style={[styles.dot, index <= reached && styles.visited, step === index && styles.current]}
            />
          ))}
        </View>
        <View style={styles.actions}>
          {step > 0 && (
            <Pressable
              accessibilityRole="button"
              disabled={busy}
              onPress={() => slide(-1)}
              style={[styles.action, styles.secondary]}
            >
              <CustomText style={styles.title}>Previous</CustomText>
            </Pressable>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled }}
            disabled={disabled}
            onPress={() => (step === last ? save(false) : slide(1))}
            style={[styles.action, disabled && styles.disabled]}
          >
            <CustomText style={styles.title}>
              {busy ? "Saving…" : step === last ? "Finish" : "Next"}
            </CustomText>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
