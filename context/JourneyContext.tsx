import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

import { profile as localProfile, resolvePlan, type Profile } from "@/data/plan";
import { readSelection, saveSelection } from "@/data/profileStorage";
import { Colors } from "../config/constants";

type Journey = {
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
  return { profile, plan: profile && resolvePlan(profile) };
}

export function JourneyProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ active: boolean; saved?: Profile | null }>();
  const [error, setError] = useState(false);
  const [attempt, retry] = useState(0);

  useEffect(() => {
    let mounted = true;
    readSelection()
      .then((saved) => {
        if (mounted) setState({ active: saved === undefined, saved });
      })
      .catch(() => {
        if (mounted) setError(true);
      });
    return () => {
      mounted = false;
    };
  }, [attempt]);

  if (!state)
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: Colors.PRIMARY,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {error ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setError(false);
              retry((n) => n + 1);
            }}
          >
            <Text style={{ color: Colors.WHITE, padding: 20 }}>
              Couldn’t load your plan. Tap to retry.
            </Text>
          </Pressable>
        ) : (
          <ActivityIndicator color={Colors.TINT} />
        )}
      </View>
    );

  async function finish(selection: Profile | null) {
    const saved = selection ?? state?.saved ?? null;
    await saveSelection(saved);
    setState({ active: false, saved });
  }

  return (
    <JourneyContext.Provider
      value={{
        active: state.active,
        profile: state.saved === undefined ? localProfile : (state.saved ?? undefined),
        restart: () => setState({ ...state, active: true }),
        finish,
      }}
    >
      {children}
    </JourneyContext.Provider>
  );
}
