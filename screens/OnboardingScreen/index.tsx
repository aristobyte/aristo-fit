import type { Choices, PlanType } from "@/types";
import { useRef, useState } from "react";
import { Animated, PanResponder, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CustomText, PlanIllustration } from "@/components";
import { useContent, useConfig, useTranslation } from "@/hooks";
import { Constants, JourneyService } from "@/services";
import { useJourney } from "@/context";
import { ChoiceField, Radio } from "./Choices";
import { useStyles } from "./styles";

export const OnboardingScreen = () => {
  const styles = useStyles();
  const { goals, pages, targetFields } = useConfig();
  const { onboarding: copy, plans: planTypes, plan, profile: profileText } = useContent();
  const t = useTranslation();
  const last = pages.length + 1;
  const { profile, finish } = useJourney();
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [goal, setGoal] = useState<PlanType | undefined>(profile?.plan);
  const [values, setValues] = useState<Choices>(() =>
    JourneyService.initialChoices(profile, targetFields),
  );
  const [withTargets, setWithTargets] = useState(!!profile?.targets);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const offset = useRef(new Animated.Value(0)).current;
  const page = pages[step - 1];
  const missing = withTargets && targetFields.some((field) => !values[field.key]);
  const disabled = busy || !goal || (step === last && missing);

  const slide = (direction: number) => {
    const next = step + direction;
    if (busy || next < 0 || next > last || (direction > 0 && !goal)) return;
    setStep(next);
    setReached(Math.max(reached, next));
    setFailed(false);
    offset.setValue(direction * Constants.ONBOARDING_SLIDE_DISTANCE);
    Animated.timing(offset, {
      toValue: 0,
      duration: Constants.ONBOARDING_SLIDE_MS,
      useNativeDriver: true,
    }).start();
  };

  const swipe = PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, { dx, dy }) =>
      Math.abs(dx) > Constants.SWIPE_ACTIVATION_DISTANCE &&
      Math.abs(dx) > Math.abs(dy) * Constants.SWIPE_HORIZONTAL_RATIO,
    onPanResponderRelease: (_, { dx }) => {
      if (Math.abs(dx) > Constants.SWIPE_PAGE_DISTANCE) slide(dx < 0 ? 1 : -1);
    },
  });

  const save = async (skip: boolean) => {
    if (busy || (!skip && disabled)) return;
    setBusy(true);
    try {
      await finish(
        skip || !goal
          ? null
          : JourneyService.buildProfile(goal, values, withTargets, profile, targetFields),
      );
    } catch {
      setBusy(false);
      setFailed(true);
    }
  };

  const change = (key: keyof Choices, value?: string) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.bar}>
        <CustomText style={styles.eyebrow}>{copy.progress(step + 1, last + 1)}</CustomText>
        <Pressable
          style={styles.skip}
          accessibilityRole="button"
          disabled={busy}
          onPress={() => save(true)}
        >
          <CustomText>{copy.skip}</CustomText>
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
                {copy.goal}
              </CustomText>
              <CustomText style={styles.detail}>{copy.intro}</CustomText>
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
                {plan.daily}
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
              <CustomText style={styles.detail}>{copy.targetIntro}</CustomText>
              <Radio
                label={copy.noTargets}
                selected={!withTargets}
                onPress={() => setWithTargets(false)}
              />
              <Radio
                label={copy.setTargets}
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
              {missing && <CustomText style={styles.detail}>{copy.missing}</CustomText>}
            </>
          ) : (
            <>
              <CustomText accessibilityRole="header" style={styles.heading}>
                {t(page.title)}
              </CustomText>
              <CustomText style={styles.detail}>{t(page.intro)}</CustomText>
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
            {copy.saveError}
          </CustomText>
        )}
        <View accessible accessibilityLabel={copy.position(step + 1, last + 1)} style={styles.dots}>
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
              <CustomText style={styles.title}>{copy.previous}</CustomText>
            </Pressable>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled }}
            disabled={disabled}
            onPress={() => (step === last ? save(false) : slide(1))}
            style={[styles.action, disabled && styles.disabled]}
          >
            <CustomText style={[styles.title, styles.actionTitle]}>
              {busy ? profileText.saving : step === last ? copy.finish : copy.next}
            </CustomText>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
};
