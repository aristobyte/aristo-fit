import React from "react";
import { Stack } from "expo-router";

export default function UserLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" options={{ headerShown: false, animation: "ios_from_right" }} />
      <Stack.Screen name="my-workout" options={{ animation: "ios_from_right" }} />
      <Stack.Screen name="edit" options={{ animation: "ios_from_right" }} />
      <Stack.Screen name="plan" options={{ animation: "ios_from_right" }} />
    </Stack>
  );
}
