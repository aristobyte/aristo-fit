import type { Choices, PlanType } from "@/types";
import { useContext, useRef, useState } from "react";
import { ActivityIndicator, Animated, PanResponder, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { TargetPreview, CustomInput, CustomText, PlanIllustration } from "@/components";
import { useTheme, useContent, useConfig, useTranslation } from "@/hooks";
import { Constants, JourneyService } from "@/services";
import { useJourney, usePreferences, useReducedMotion, UserDataContext } from "@/context";
import { ChoiceField, Radio } from "./Choices";
import { useStyles } from "./styles";

export const OnboardingScreen = () => {
  const styles = useStyles();
  const { colors } = useTheme();
  const { goals, pages, targetFields } = useConfig();
  const { onboarding: copy, plans: planTypes, plan, profile: profileText } = useContent();
  const t = useTranslation();
  const { profile, finish, planOnly } = useJourney();
  const { options, update, loading } = usePreferences();
  const user = useContext(UserDataContext);
  const reduced = useReducedMotion();
  const [name, setName] = useState<string>();
  const goalStep = planOnly ? 0 : pages.length;
  const last = planOnly ? 0 : goalStep + 1;
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [goal, setGoal] = useState<PlanType | undefined>(profile?.plan);
  const [values, setValues] = useState<Choices>(() =>
    profile ? JourneyService.initialChoices(profile, targetFields) : options.details,
  );
  const { planner } = useContent();
  const [automatic, setAutomatic] = useState(
    !profile?.targets && profile?.modes?.[profile.plan] !== "off",
  );
  const [withTargets, setWithTargets] = useState(!!profile?.targets);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const offset = useRef(new Animated.Value(0)).current;
  const page = pages[step];
  const missing = withTargets && targetFields.some((field) => !values[field.key]);
  const disabled =
    busy || loading || (step >= goalStep && !goal) || (!planOnly && step === last && missing);

  const slide = (direction: number) => {
    const next = step + direction;
    if (busy || next < 0 || next > last || (direction > 0 && disabled)) return;
    setStep(next);
    setReached(Math.max(reached, next));
    setFailed(false);
    if (reduced) return;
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
      if (!planOnly && name?.trim()) await user?.updateDisplayName(name.trim());
      if (skip || !goal) {
        if (!planOnly && Object.values(values).some(Boolean) && !(await update({ details: values })))
          throw new Error();
        await finish(null);
      } else if (planOnly) {
        const targets =
          profile?.targetsByPlan?.[goal] ?? (profile?.plan === goal ? profile.targets : undefined);
        const initial = profile ? JourneyService.initialChoices(profile, targetFields) : options.details;
        await finish(
          JourneyService.buildProfile(
            goal,
            {
              ...initial,
              ...(targets
                ? Object.fromEntries(targetFields.map(({ key }) => [key, String(targets[key])]))
                : {}),
            },
            !!targets,
            profile,
            targetFields,
            profile?.modes?.[goal] !== "off",
          ),
        );
      } else
        await finish(
          JourneyService.buildProfile(goal, values, withTargets, profile, targetFields, automatic),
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
        <CustomText style={styles.eyebrow}>
          {planOnly ? plan.choose : copy.progress(step + 1, last + 1)}
        </CustomText>
        <Pressable
          style={styles.skip}
          accessibilityRole="button"
          disabled={busy || loading}
          onPress={() => save(true)}
        >
          <CustomText>{copy.skip}</CustomText>
        </Pressable>
      </View>
      <Animated.View
        {...swipe.panHandlers}
        style={[styles.flex, { transform: [{ translateX: offset }] }]}
      >
        <ScrollView automaticallyAdjustKeyboardInsets keyboardShouldPersistTaps="handled" key={step} contentContainerStyle={styles.content}>
          {step === goalStep ? (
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
                label={planner.auto}
                selected={automatic}
                onPress={() => {
                  setAutomatic(true);
                  setWithTargets(false);
                }}
              />
              {automatic && goal && <TargetPreview goal={goal} values={values} />}
              <Radio
                label={copy.noTargets}
                selected={!withTargets && !automatic}
                onPress={() => {
                  setAutomatic(false);
                  setWithTargets(false);
                }}
              />
              <Radio
                label={copy.setTargets}
                selected={withTargets}
                onPress={() => {
                  setAutomatic(false);
                  setWithTargets(true);
                }}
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
              {step === 0 && (
                <>
                  <CustomText style={styles.title}>{profileText.displayName}</CustomText>
                  <CustomInput
                    accessibilityLabel={profileText.displayName}
                    maxLength={Constants.DISPLAY_NAME_MAX_LENGTH}
                    value={name ?? user?.userData.displayName ?? ""}
                    onChangeText={setName}
                    returnKeyType="done"
                  />
                </>
              )}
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
        {!planOnly && (
          <View accessible accessibilityLabel={copy.position(step + 1, last + 1)} style={styles.dots}>
            {Array.from({ length: last + 1 }, (_, index) => (
              <View
                key={index}
                style={[
                  styles.dot,
                  index <= reached && styles.visited,
                  step === index && styles.current,
                ]}
              />
            ))}
          </View>
        )}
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
            style={[styles.action, { flexDirection: "row", gap: 6 }, disabled && styles.disabled]}
          >
            {busy && <ActivityIndicator color={colors.onAccent} />}
            <CustomText style={[styles.title, styles.actionTitle]}>
              {busy ? profileText.saving : step === last ? copy.finish : copy.next}
            </CustomText>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
};
