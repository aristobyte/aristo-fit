import * as SplashScreen from "expo-splash-screen";
import { useTheme } from "@/hooks";
import { Stack } from "expo-router";

import { BadgeCelebration, Header, AppProviders } from "@/components";
import { AchievementProvider, JourneyProvider, useJourney } from "@/context";

void SplashScreen.preventAutoHideAsync();

function Navigation() {
  const { colors } = useTheme();
  const { active } = useJourney();
  return (
    <Stack
      screenOptions={{
        contentStyle: { backgroundColor: colors.background },
        header: function () {
          return <Header />;
        },
      }}
    >
      <Stack.Protected guard={active}>
        <Stack.Screen name="onboarding" options={{ headerShown: false, animation: "fade" }} />
      </Stack.Protected>
      <Stack.Protected guard={!active}>
        <Stack.Screen name="index" options={{ headerShown: false, animation: "fade" }} />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="recipe/[id]" />
        <Stack.Screen name="settings" options={{ animation: "ios_from_right" }} />
        <Stack.Screen name="user" options={{ animation: "ios_from_right" }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AppProviders>
      <JourneyProvider>
        <AchievementProvider>
          <Navigation />
          <BadgeCelebration />
        </AchievementProvider>
      </JourneyProvider>
    </AppProviders>
  );
}
