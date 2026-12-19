import type { Profile } from "@/types";
import { ThemeContext } from "./ThemeContext";
import { useMemo, createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

import { PlanService, ProfileService, ContentService } from "@/services";

import { ContentContext } from "./ContentContext";
import { ConfigContext } from "./ConfigContext";

const localProfile = PlanService.localProfile();

type Journey = {
  planOnly: boolean;
  active: boolean;
  profile?: Profile;
  restart: () => void;
  finish: (selection: Profile | null) => Promise<void>;
};

const JourneyContext = createContext<Journey | null>(null);

export function useJourney() {
  const context = useContext(JourneyContext);
  if (!context) throw new Error("JourneyProvider is required.");
  return context;
}

export function useSelection() {
  const context = useContext(JourneyContext);
  const profile = context ? context.profile : localProfile;
  const { meals } = useContext(ConfigContext);
  const plan = useMemo(
    function () {
      return profile && PlanService.resolvePlan(profile, meals);
    },
    [profile, meals],
  );
  return { profile, plan };
}

export function useProfileDetails() {
  const { profile, plan } = useSelection();
  const content = useContext(ContentContext);
  const { pages } = useContext(ConfigContext);
  const answers = { ...profile?.answers };
  for (const page of pages) {
    const lines: string[] = [];
    for (const field of page.fields) {
      const value = profile?.choices?.[field.key];
      if (value)
        lines.push(
          content.onboarding.answer(
            ContentService.get(content, field.label),
            ContentService.option(content, field, value),
          ),
        );
    }
    if (lines.length) {
      const title = ContentService.get(content, page.title);
      answers[title] = [...(answers[title] ?? []), ...lines];
    }
  }

  const guidance = profile?.defaultGuidance ? content.guidance : (plan?.guidance ?? []);
  const sex =
    profile?.sex &&
    (content.about.sex.options[profile.sex as keyof typeof content.about.sex.options] ?? profile.sex);
  return { profile, plan, answers, sex, guidance };
}

export function JourneyProvider({ children }: { children: ReactNode }) {
  const { colors } = useContext(ThemeContext);
  const { onboarding } = useContext(ContentContext);
  const [state, setState] = useState<{ active: boolean; saved?: Profile | null }>();
  const [error, setError] = useState(false);
  const [attempt, retry] = useState(0);

  useEffect(
    function () {
      let mounted = true;
      async function loadSelection() {
        try {
          const saved = await ProfileService.readSelection();
          if (mounted) setState({ active: saved === undefined, saved });
        } catch {
          if (mounted) setError(true);
        }
      }
      void loadSelection();
      return function () {
        mounted = false;
      };
    },
    [attempt],
  );

  if (!state)
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {error ? (
          <Pressable
            accessibilityRole="button"
            onPress={function () {
              setError(false);
              retry(function (n) {
                return n + 1;
              });
            }}
          >
            <Text style={{ color: colors.text, padding: 20 }}>{onboarding.loadError}</Text>
          </Pressable>
        ) : (
          <ActivityIndicator color={colors.accent} />
        )}
      </View>
    );

  async function finish(selection: Profile | null) {
    const saved = selection ?? state?.saved ?? null;
    await ProfileService.saveSelection(saved);
    setState({ active: false, saved });
  }

  return (
    <JourneyContext.Provider
      value={{
        planOnly: state.saved !== undefined,
        active: state.active,
        profile: state.saved === undefined ? localProfile : (state.saved ?? undefined),
        restart: function () {
          return setState({ ...state, active: true });
        },
        finish,
      }}
    >
      {children}
    </JourneyContext.Provider>
  );
}
