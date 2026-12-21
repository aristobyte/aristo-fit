import { Stack } from "expo-router";

export default function LogLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, headerShadowVisible: false }}>
      <Stack.Screen name="index" />
    </Stack>
  );
}
