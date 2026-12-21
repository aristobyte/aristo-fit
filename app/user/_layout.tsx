import React from "react";
import { Stack } from "expo-router";

export default function UserLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="my-workout" />
      <Stack.Screen name="edit" />
      <Stack.Screen name="plan" />
    </Stack>
  );
}
