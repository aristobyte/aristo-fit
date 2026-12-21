import { Stack } from "expo-router";

export default function AddLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, headerShadowVisible: false }}>
      <Stack.Screen name="index" />
    </Stack>
  );
}
