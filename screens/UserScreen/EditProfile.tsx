import { useState } from "react";
import { router } from "expo-router";
import { useJourney, usePreferences } from "@/context";
import { useConfig, useContent, useTranslation, useUserData } from "@/hooks";
import { Constants, JourneyService } from "@/services";
import {
  TargetPreview,
  Box,
  Section,
  ScreenBody,
  Spinner,
  CustomInput,
  CustomText,
  Button,
} from "@/components";
import type { Choices } from "@/types";
import { ChoiceField, Radio } from "../OnboardingScreen/Choices";

export const EditProfile = () => {
  const user = useUserData();
  const { loading } = usePreferences();
  const { common } = useContent();
  if (user.error) return <Button onPress={user.reload}>{common.retry}</Button>;
  return loading || !user.ready ? <Spinner /> : <ProfileForm />;
};
const ProfileForm = () => {
  const { profile, finish } = useJourney();
  const { options, update } = usePreferences();
  const { pages, targetFields } = useConfig();
  const { profile: copy, onboarding, plan } = useContent();
  const t = useTranslation();
  const { userData, updateDisplayName } = useUserData();
  const [name, setName] = useState(userData.displayName);
  const [values, setValues] = useState<Choices>(() =>
    profile ? JourneyService.initialChoices(profile, targetFields) : options.details,
  );
  const { planner } = useContent();
  const [automatic, setAutomatic] = useState(
    !profile?.targets && profile?.modes?.[profile.plan] !== "off",
  );
  const [withTargets, setTargets] = useState(!!profile?.targets);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const missing = withTargets && targetFields.some((field) => !values[field.key]);
  const save = async () => {
    if (busy || missing) return;
    setBusy(true);
    setError(false);
    try {
      if (name.trim() !== userData.displayName) await updateDisplayName(name.trim());
      if (profile)
        await finish(
          JourneyService.buildProfile(
            profile.plan,
            values,
            withTargets,
            profile,
            targetFields,
            automatic,
          ),
        );
      else if (!(await update({ details: values }))) throw new Error();
      if (router.canGoBack()) router.back();
      else router.replace("/user");
    } catch {
      setError(true);
      setBusy(false);
    }
  };
  const change = (key: keyof Choices, value?: string) =>
    setValues((current) => ({ ...current, [key]: value }));
  return (
    <ScreenBody>
      <Section title={copy.displayName}>
        <CustomInput
          accessibilityLabel={copy.displayName}
          maxLength={Constants.DISPLAY_NAME_MAX_LENGTH}
          value={name}
          onChangeText={setName}
        />
      </Section>
      {pages.map((page) => (
        <Section key={page.title} title={t(page.title)}>
          <Box>
            {page.fields.map((field) => (
              <ChoiceField
                key={field.key}
                field={field}
                value={values[field.key]}
                change={(value) => change(field.key, value)}
              />
            ))}
          </Box>
        </Section>
      ))}
      {profile && (
        <Section title={plan.daily}>
          <Radio
            label={planner.auto}
            selected={automatic}
            onPress={() => {
              setAutomatic(true);
              setTargets(false);
            }}
          />
          {automatic && <TargetPreview goal={profile.plan} values={values} />}
          <Radio
            label={onboarding.noTargets}
            selected={!withTargets && !automatic}
            onPress={() => {
              setAutomatic(false);
              setTargets(false);
            }}
          />
          <Radio
            label={onboarding.setTargets}
            selected={withTargets}
            onPress={() => {
              setAutomatic(false);
              setTargets(true);
            }}
          />
          {withTargets &&
            targetFields.map((field) => (
              <ChoiceField
                field={field}
                key={field.key}
                value={values[field.key]}
                change={(value) => change(field.key, value)}
              />
            ))}
          {missing && <CustomText>{onboarding.missing}</CustomText>}
        </Section>
      )}
      {error && <CustomText accessibilityRole="alert">{copy.saveError}</CustomText>}
      <Button busy={busy} disabled={missing} icon="Check" onPress={save}>
        {copy.save}
      </Button>
    </ScreenBody>
  );
};
