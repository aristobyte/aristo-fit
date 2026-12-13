import { Stack } from "expo-router";

export default function GoalsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, headerShadowVisible: false }}>
      <Stack.Screen
        name="index"
        options={{ headerShown: false, animation: "ios_from_right" }}
      />
    </Stack>
  );
}
