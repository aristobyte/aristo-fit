import { Stack } from "expo-router";

import { Header } from "@/components";
import { AppProviders } from "../components/AppProviders";
import { JourneyProvider, useJourney } from "../context/JourneyContext";

function Navigation() {
  const { active } = useJourney();
  return (
    <Stack screenOptions={{ header: () => <Header /> }}>
      <Stack.Protected guard={active}>
        <Stack.Screen name="onboarding" options={{ headerShown: false, animation: "fade" }} />
      </Stack.Protected>
      <Stack.Protected guard={!active}>
        <Stack.Screen name="index" options={{ headerShown: false, animation: "fade" }} />
        <Stack.Screen name="(tabs)" />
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
        <Navigation />
      </JourneyProvider>
    </AppProviders>
  );
}
