import { Stack } from "expo-router";

export default function LogLayout() {
  return (
    <Stack screenOptions={{ headerShown: true, headerShadowVisible: false }}>
      <Stack.Screen
        name="index"
        options={{ headerShown: true, animation: "ios_from_right" }}
      />
    </Stack>
  );
}
