import { Stack } from "expo-router";

import { Header } from "@/components";
import { AppProviders } from "../components/AppProviders";

export default function RootLayout() {
  return (
    <AppProviders>
      <Stack screenOptions={{ header: () => <Header /> }}>
        <Stack.Screen name="index" options={{ headerShown: false, animation: "fade" }} />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="settings" options={{ animation: "ios_from_right" }} />
        <Stack.Screen name="user" options={{ animation: "ios_from_right" }} />
      </Stack>
    </AppProviders>
  );
}
